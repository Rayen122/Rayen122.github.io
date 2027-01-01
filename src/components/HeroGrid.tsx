import { useState } from 'react'
import { AnimatePresence, cubicBezier, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import type { MotionValue } from 'framer-motion'
import type { Project } from '../data/projects'
import { tileOf } from '../data/projects'

/** Scroll progress at which the first card starts to fall into place, and how the others follow. */
const START = 0.42
const STAGGER = 0.026
const TRAVEL = 0.27

const settle = cubicBezier(0.16, 1, 0.3, 1)

/** Where each card flies in from — scattered around the screen so they converge instead of marching in. */
const ORIGINS = [
  { x: '-75vw', y: '-14vh', rotate: -9 },
  { x: '-6vw', y: '-95vh', rotate: 5 },
  { x: '80vw', y: '-30vh', rotate: 11 },
  { x: '-80vw', y: '42vh', rotate: 10 },
  { x: '10vw', y: '100vh', rotate: -6 },
  { x: '85vw', y: '48vh', rotate: -12 },
]

type HeroGridProps = {
  projects: Project[]
  /** Hero scroll progress; leave it out to lay the grid down flat, without the entrance. */
  progress?: MotionValue<number>
  onOpen: (project: Project) => void
}

function Card({
  project,
  index,
  progress,
  onOpen,
  onHover,
}: {
  project: Project
  index: number
  progress: MotionValue<number>
  onOpen: () => void
  onHover: (project: Project | null) => void
}) {
  const origin = ORIGINS[index % ORIGINS.length]
  const range = [START + index * STAGGER, START + index * STAGGER + TRAVEL]
  const x = useTransform(progress, range, [origin.x, '0vw'], { ease: settle })
  const y = useTransform(progress, range, [origin.y, '0vh'], { ease: settle })
  const rotate = useTransform(progress, range, [origin.rotate, 0], { ease: settle })

  return (
    <motion.li style={{ x, y, rotate }} className="hero-card min-w-0">
      <button
        type="button"
        onClick={onOpen}
        onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(project)}
        onPointerLeave={() => onHover(null)}
        aria-label={`${project.name}, ${project.category} — voir les captures`}
        className="group block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
      >
        <span className="relative block aspect-[16/10] overflow-hidden rounded-md bg-white/5 after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-white/15">
          <img
            src={tileOf(project)}
            alt=""
            width={1024}
            height={640}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
          />
        </span>
        <span className="hidden truncate pt-1.5 text-[0.8rem] text-mist/80 [@media(hover:none)]:block">
          {project.name}
        </span>
      </button>
    </motion.li>
  )
}

export default function HeroGrid({ projects, progress, onOpen }: HeroGridProps) {
  const settled = useMotionValue(1)
  const source = progress ?? settled
  // Hidden cards would still take keyboard focus while parked off-screen.
  const visibility = useTransform(source, (p) => (p > START ? 'visible' : 'hidden'))

  const [hovered, setHovered] = useState<Project | null>(null)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const labelX = useSpring(pointerX, { stiffness: 500, damping: 40, mass: 0.4 })
  const labelY = useSpring(pointerY, { stiffness: 500, damping: 40, mass: 0.4 })

  return (
    <motion.div
      style={{ visibility }}
      className="relative"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        pointerX.set(e.clientX - box.left)
        pointerY.set(e.clientY - box.top)
      }}
    >
      <ul className="hero-grid list-none">
        {projects.map((project, i) => (
          <Card
            key={project.id}
            project={project}
            index={i}
            progress={source}
            onOpen={() => onOpen(project)}
            onHover={setHovered}
          />
        ))}
      </ul>

      <AnimatePresence>
        {hovered ? (
          <motion.span
            aria-hidden="true"
            style={{ x: labelX, y: labelY }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute left-4 top-4 z-10 whitespace-nowrap rounded-full bg-mist px-3.5 py-1.5 text-sm font-medium text-ink"
          >
            {hovered.name}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.div>
  )
}
