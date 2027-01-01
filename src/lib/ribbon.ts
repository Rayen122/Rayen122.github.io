/**
 * The hero ribbon: one strip of project tiles sliding along a fixed 3D path, drawn in raw WebGL2.
 *
 * The path is an ascending loop — it enters far away at the bottom, swings round on the right, passes
 * close to the camera, turns back on the left and leaves far away at the top. Only the strip's position
 * along that path changes, so the whole sweep is driven by a single number between 0 and 1.
 */

const TILE_RATIO = 1.6
/** Space between two tiles, in tile heights. */
const GAP = 0.035
/** Quads per tile: enough for the tight turns to stay smooth. */
const SEGMENTS = 22
const PATH_SAMPLES = 480
const FLOATS_PER_VERTEX = 9

const TAN_HALF_FOV = Math.tan((40 * Math.PI) / 360)
const NEAR = 0.1
const FAR = 40

/**
 * Control points as [x, y, depth, bank]. x and y are fractions of the visible half-width/half-height at
 * that depth, so the loop frames itself the same way on a phone and on an ultrawide. bank is in radians.
 */
const PATH: [number, number, number, number][] = [
  [-2.3, -0.7, 10.5, 0.05],
  [-1.5, -0.66, 10.5, 0.05],
  [-0.7, -0.6, 10.5, 0.08],
  [0.1, -0.53, 10, 0.05],
  [0.8, -0.42, 8.6, -0.1],
  [1.22, -0.26, 6, -0.32],
  [1.02, -0.12, 3.9, -0.16],
  [0.35, -0.02, 3, 0.04],
  [-0.45, 0.04, 3.05, 0.1],
  [-1.08, 0.12, 4.2, 0.34],
  [-1.08, 0.3, 6.6, 0.5],
  [-0.6, 0.45, 9, 0.22],
  [0.1, 0.56, 10.5, 0.1],
  [0.9, 0.68, 11, 0.05],
  [1.5, 0.76, 11, 0],
]

const VERTEX_SHADER = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aTile; // u, v, layer
uniform vec2 uLens;    // 1 / (tan * aspect), 1 / tan
uniform vec2 uDepth;   // projection terms for z
uniform vec2 uTilt;    // yaw, pitch — follows the pointer
out vec2 vUv;
out float vLayer;
out float vFacing;
out float vDistance;

const float PIVOT = 6.0;

vec3 tilt(vec3 p) {
  float cy = cos(uTilt.x), sy = sin(uTilt.x), cx = cos(uTilt.y), sx = sin(uTilt.y);
  p = vec3(cy * p.x + sy * p.z, p.y, cy * p.z - sy * p.x);
  return vec3(p.x, cx * p.y - sx * p.z, cx * p.z + sx * p.y);
}

void main() {
  vec3 p = tilt(aPosition + vec3(0.0, 0.0, PIVOT)) - vec3(0.0, 0.0, PIVOT);
  vUv = aTile.xy;
  vLayer = aTile.z;
  vFacing = dot(normalize(tilt(aNormal)), normalize(-p));
  vDistance = -p.z;
  gl_Position = vec4(p.xy * uLens, uDepth.x * p.z + uDepth.y, -p.z);
}`

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray uTiles;
uniform float uReady[MAX_TILES];
in vec2 vUv;
in float vLayer;
in float vFacing;
in float vDistance;
out vec4 outColor;

const float RATIO = ${TILE_RATIO.toFixed(4)};
const float GAP = ${GAP.toFixed(4)};
const float RADIUS = 0.03;

void main() {
  // The strip is seen from both sides; mirror each tile on the inner one so it always reads correctly.
  float u = vFacing > 0.0 ? vUv.x : 1.0 - vUv.x;
  vec2 p = (vec2(u, vUv.y) - 0.5) * vec2(RATIO + GAP, 1.0);
  vec2 halfSize = vec2(RATIO, 1.0) * 0.5;
  vec2 q = abs(p) - halfSize + RADIUS;
  float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - RADIUS;
  float alpha = 1.0 - smoothstep(-fwidth(edge), 0.0, edge);
  if (alpha < 0.02) discard;

  int layer = int(vLayer + 0.5);
  vec2 uv = p / vec2(RATIO, 1.0) + 0.5;
  vec3 color = mix(vec3(0.085, 0.08, 0.1), texture(uTiles, vec3(uv, float(layer))).rgb, uReady[layer]);

  // Paper-like falloff: tiles darken as they turn edge-on, recede, or show their inner side.
  float shade = mix(0.42, 1.0, smoothstep(0.0, 0.75, abs(vFacing)));
  shade *= mix(1.0, 0.72, smoothstep(4.0, 11.0, vDistance));
  color *= shade;

  outColor = vec4(color * alpha, alpha);
}`

type Vec3 = [number, number, number]

const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const normalize = (v: Vec3): Vec3 => {
  const l = Math.hypot(...v) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}

/** Uniform Catmull-Rom through the control points, for every component at once. */
function catmullRom(points: number[][], t: number): number[] {
  const last = points.length - 1
  const x = Math.min(Math.max(t, 0), 1) * last
  const i = Math.min(Math.floor(x), last - 1)
  const f = x - i
  const [a, b, c, d] = [points[Math.max(i - 1, 0)], points[i], points[i + 1], points[Math.min(i + 2, last)]]
  return b.map(
    (_, k) =>
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * f +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f),
  )
}

type Path = { length: number; position: Float32Array; side: Float32Array; normal: Float32Array }

/** Resample the curve at even distances, with the strip's width direction and normal at each step. */
function buildPath(aspect: number): Path {
  const world = PATH.map(([x, y, d, bank]) => [
    x * d * TAN_HALF_FOV * aspect,
    y * d * TAN_HALF_FOV,
    -d,
    bank,
  ])

  const dense = PATH_SAMPLES * 4
  const raw = Array.from({ length: dense + 1 }, (_, i) => catmullRom(world, i / dense))
  const distance = [0]
  for (let i = 1; i <= dense; i++) {
    const [a, b] = [raw[i - 1], raw[i]]
    distance.push(distance[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))
  }
  const length = distance[dense]

  const even: number[][] = []
  for (let i = 0, k = 0; i <= PATH_SAMPLES; i++) {
    const target = (i / PATH_SAMPLES) * length
    while (k < dense - 1 && distance[k + 1] < target) k++
    const f = (target - distance[k]) / (distance[k + 1] - distance[k] || 1)
    even.push(raw[k].map((v, c) => v + (raw[k + 1][c] - v) * f))
  }

  const position = new Float32Array((PATH_SAMPLES + 1) * 3)
  const side = new Float32Array((PATH_SAMPLES + 1) * 3)
  const normal = new Float32Array((PATH_SAMPLES + 1) * 3)
  even.forEach((p, i) => {
    const before = even[Math.max(i - 1, 0)]
    const after = even[Math.min(i + 1, PATH_SAMPLES)]
    const tangent = normalize([after[0] - before[0], after[1] - before[1], after[2] - before[2]])
    // "Up" made perpendicular to the direction of travel, then banked around it.
    const up = normalize([-tangent[1] * tangent[0], 1 - tangent[1] * tangent[1], -tangent[1] * tangent[2]])
    const right = cross(tangent, up)
    const [cos, sin] = [Math.cos(p[3]), Math.sin(p[3])]
    const s: Vec3 = [
      up[0] * cos + right[0] * sin,
      up[1] * cos + right[1] * sin,
      up[2] * cos + right[2] * sin,
    ]
    position.set(p.slice(0, 3), i * 3)
    side.set(s, i * 3)
    normal.set(cross(s, tangent), i * 3)
  })

  return { length, position, side, normal }
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(`Ribbon shader: ${gl.getShaderInfoLog(shader)}`)
  }
  return shader
}

export type Ribbon = {
  /** progress 0 → 1 runs the strip from off-screen bottom to off-screen top. */
  render: (progress: number, yaw: number, pitch: number) => void
  resize: () => void
  dispose: () => void
}

/** Returns null when WebGL2 is unavailable — the hero then simply runs without its ribbon. */
export function createRibbon(canvas: HTMLCanvasElement, sources: string[]): Ribbon | null {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!context) return null
  const gl = context
  const count = sources.length

  const program = gl.createProgram()
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER.replace('MAX_TILES', String(count))))
  gl.linkProgram(program)
  gl.useProgram(program)

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const uLens = uniform('uLens')
  const uTilt = uniform('uTilt')
  const uReady = uniform('uReady')
  gl.uniform2f(uniform('uDepth'), -(FAR + NEAR) / (FAR - NEAR), (-2 * FAR * NEAR) / (FAR - NEAR))

  // --- geometry: two vertices per step, rewritten each frame; the triangle list never changes.
  const steps = SEGMENTS + 1
  const vertices = new Float32Array(count * steps * 2 * FLOATS_PER_VERTEX)
  const indices: number[] = []
  for (let tile = 0; tile < count; tile++) {
    for (let j = 0; j < SEGMENTS; j++) {
      const a = (tile * steps + j) * 2
      indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3)
    }
  }
  const vertexBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, vertices.byteLength, gl.DYNAMIC_DRAW)
  const indexBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW)
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, FLOATS_PER_VERTEX * 4, i * 12)
  }

  // --- tiles: one texture-array layer each, so mipmaps never bleed between neighbours.
  const small = Math.min(window.innerWidth, window.innerHeight) < 600
  const tileW = small ? 512 : 1024
  const tileH = tileW / TILE_RATIO
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture)
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(tileW)) + 1, gl.RGBA8, tileW, tileH, count)
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic')
  if (anisotropy) {
    const max = gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number
    gl.texParameterf(gl.TEXTURE_2D_ARRAY, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, max))
  }

  let disposed = false
  const loadedAt = new Array<number>(count).fill(Infinity)
  const ready = new Float32Array(count)
  const scratch = document.createElement('canvas')
  scratch.width = tileW
  scratch.height = tileH
  const scratch2d = scratch.getContext('2d')

  sources.forEach((src, layer) => {
    const image = new Image()
    image.src = src
    image
      .decode()
      .then(() => {
        if (disposed || !scratch2d) return
        scratch2d.drawImage(image, 0, 0, tileW, tileH)
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture)
        gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, tileW, tileH, 1, gl.RGBA, gl.UNSIGNED_BYTE, scratch)
        gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
        loadedAt[layer] = performance.now()
      })
      // A missing tile stays a plain dark panel.
      .catch(() => {})
  })

  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 0)

  let path = buildPath(1)
  let tileHeight = 1

  function resize() {
    const { clientWidth, clientHeight } = canvas
    if (!clientWidth || !clientHeight) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(clientWidth * dpr)
    canvas.height = Math.round(clientHeight * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
    const aspect = clientWidth / clientHeight
    path = buildPath(aspect)
    // Closest pass: a tile takes 42% of the height, but never more than 74% of a narrow screen.
    const visible = 2 * 3 * TAN_HALF_FOV
    tileHeight = Math.min(0.42 * visible, (0.74 * visible * aspect) / TILE_RATIO)
    gl.uniform2f(uLens, 1 / (TAN_HALF_FOV * aspect), 1 / TAN_HALF_FOV)
  }

  function writeVertex(offset: number, k: number, f: number, half: number, u: number, v: number, layer: number) {
    const { position, side, normal } = path
    for (let c = 0; c < 3; c++) {
      const [a, b] = [k * 3 + c, k * 3 + 3 + c]
      const p = position[a] + (position[b] - position[a]) * f
      const s = side[a] + (side[b] - side[a]) * f
      vertices[offset + c] = p + s * half
      vertices[offset + 3 + c] = normal[a] + (normal[b] - normal[a]) * f
    }
    vertices[offset + 6] = u
    vertices[offset + 7] = v
    vertices[offset + 8] = layer
  }

  function render(progress: number, yaw: number, pitch: number) {
    if (gl.isContextLost()) return
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    const tileLength = tileHeight * (TILE_RATIO + GAP)
    const head = progress * (path.length + tileLength * count)
    if (progress <= 0 || progress >= 1) return

    let offset = 0
    for (let tile = 0; tile < count; tile++) {
      for (let j = 0; j < steps; j++) {
        const u = j / SEGMENTS
        const s = Math.min(Math.max(head - (tile + u) * tileLength, 0), path.length)
        const x = (s / path.length) * PATH_SAMPLES
        const k = Math.min(Math.floor(x), PATH_SAMPLES - 1)
        writeVertex(offset, k, x - k, tileHeight / 2, u, 0, tile)
        writeVertex(offset + FLOATS_PER_VERTEX, k, x - k, -tileHeight / 2, u, 1, tile)
        offset += FLOATS_PER_VERTEX * 2
      }
    }

    const now = performance.now()
    for (let i = 0; i < count; i++) ready[i] = Math.min(Math.max((now - loadedAt[i]) / 400, 0), 1)

    gl.uniform1fv(uReady, ready)
    gl.uniform2f(uTilt, yaw, pitch)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices)
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
  }

  function dispose() {
    disposed = true
    gl.deleteTexture(texture)
    gl.deleteBuffer(vertexBuffer)
    gl.deleteBuffer(indexBuffer)
    gl.deleteProgram(program)
  }

  resize()
  return { render, resize, dispose }
}
