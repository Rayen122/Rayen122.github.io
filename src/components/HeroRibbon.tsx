import { useEffect, useRef } from 'react'
import type { MotionValue } from 'framer-motion'
import { createRibbon } from '../lib/ribbon'

/** Where the strip rests before any scroll: its first tiles already show at the bottom of the screen. */
const REST = 0.27
const INTRO_MS = 1900
const INTRO_DELAY_MS = 250

const easeOut = (t: number) => 1 - (1 - t) ** 4

/** Canvas layer for the 3D ribbon. `progress` (0 → 1) is the scroll-driven part of the sweep. */
export default function HeroRibbon({ sources, progress }: { sources: string[]; progress: MotionValue<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ribbon = createRibbon(canvas, sources)
    if (!ribbon) return

    const startedAt = performance.now()
    const target = { x: 0, y: 0 }
    const tilt = { x: 0, y: 0 }
    let frame = 0

    const draw = (now: number) => {
      const intro = easeOut(Math.min(Math.max((now - startedAt - INTRO_DELAY_MS) / INTRO_MS, 0), 1))
      const scroll = progress.get()
      const drift = Math.sin(now / 1600) * 0.0025 * (1 - scroll)
      tilt.x += (target.x - tilt.x) * 0.05
      tilt.y += (target.y - tilt.y) * 0.05
      ribbon.render(REST * intro + (1 - REST) * scroll + drift * intro, tilt.x, tilt.y)
      frame = requestAnimationFrame(draw)
    }

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      target.x = (e.clientX / window.innerWidth - 0.5) * 0.14
      target.y = (e.clientY / window.innerHeight - 0.5) * 0.07
    }

    // Only burn frames while the hero is on screen.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    })
    visibility.observe(canvas)
    const size = new ResizeObserver(() => ribbon.resize())
    size.observe(canvas)
    window.addEventListener('pointermove', onPointer, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      visibility.disconnect()
      size.disconnect()
      window.removeEventListener('pointermove', onPointer)
      ribbon.dispose()
    }
  }, [sources, progress])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
}
