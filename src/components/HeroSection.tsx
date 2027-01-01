import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import SiteHeader from './SiteHeader'
import HeroRibbon from './HeroRibbon'
import HeroGrid from './HeroGrid'
import Lightbox from './Lightbox'
import type { LightboxState } from './Lightbox'
import { projects, tileOf } from '../data/projects'
import type { Project } from '../data/projects'

/** Tile order on the ribbon: dark and light screens alternate. The first six land in the grid. */
const RIBBON_ORDER = [
  'rais-store', 'velys', 'binetna', 'farhty', 'calyrox', 'hydro',
  'glowy', 'calyrox-mobile', 'isp', 'pet-sitter', 'john-coffee', 'khademni',
]
const RIBBON = RIBBON_ORDER.flatMap((id) => projects.find((p) => p.id === id) ?? [])
const SOURCES = RIBBON.map(tileOf)
const FEATURED = RIBBON.slice(0, 6)

const slide = { duration: 1.5, ease: [0.16, 1, 0.3, 1] as const }

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const still = useReducedMotion() ?? false
  const [viewer, setViewer] = useState<LightboxState | null>(null)

  /* One scroll timeline for the whole stage:
     0 → .44  the two words cross and leave   ·   0 → .66  the ribbon sweeps through
     .42 → .82  six projects fall into the grid, which then holds until the stage lets go. */
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 32, mass: 0.4 })
  const ribbon = useTransform(progress, [0, 0.66], [0, 1])
  const topX = useTransform(progress, [0, 0.44], ['0vw', '112vw'])
  const bottomX = useTransform(progress, [0, 0.44], ['0vw', '-112vw'])
  const portraitScale = useTransform(progress, [0, 0.3], [1, 0.82])
  const portraitOpacity = useTransform(progress, [0.24, 0.32], [1, 0])

  const open = (project: Project) =>
    setViewer({ title: project.name, images: project.gallery ?? project.images, index: 0 })

  return (
    <section ref={sectionRef} id="top" className={still ? 'relative' : 'relative h-[400svh]'}>
      <div className={`hero-stage h-[100svh] overflow-hidden ${still ? 'relative' : 'sticky top-0'}`}>
        <SiteHeader />

        <h1 className="contents" aria-label="Hi, i'm rayen">
          <motion.span style={still ? undefined : { x: topX }} className="hero-word hero-word-top" aria-hidden="true">
            <motion.span
              className="block"
              initial={still ? false : { x: '-110vw' }}
              animate={{ x: 0 }}
              transition={slide}
            >
              Hi, i&apos;m
            </motion.span>
          </motion.span>
          <motion.span
            style={still ? undefined : { x: bottomX }}
            className="hero-word hero-word-bottom"
            aria-hidden="true"
          >
            <motion.span
              className="block"
              initial={still ? false : { x: '110vw' }}
              animate={{ x: 0 }}
              transition={slide}
            >
              rayen
            </motion.span>
          </motion.span>
        </h1>

        <motion.div
          style={still ? undefined : { scale: portraitScale, opacity: portraitOpacity }}
          className="hero-portrait"
        >
          <motion.img
            src="/brand/portrait.webp"
            alt="Rayen Borgi, assis face à la mer"
            width={576}
            height={720}
            fetchPriority="high"
            initial={still ? false : { opacity: 0, scale: 1.25 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          />
        </motion.div>

        {still ? null : (
          <>
            <div className="absolute inset-0 z-10">
              <HeroRibbon sources={SOURCES} progress={ribbon} />
            </div>
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center pb-10 md:pb-6 [&_button]:pointer-events-auto">
              <HeroGrid projects={FEATURED} progress={progress} onOpen={open} />
            </div>
          </>
        )}

        <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-8 px-5 pb-6 md:px-8 md:pb-7">
          <p className="max-w-[27ch] text-[0.85rem] leading-snug text-mist/75 [text-wrap:pretty] sm:max-w-[38ch] md:text-[0.95rem] [@media(max-height:700px)]:max-w-[110ch] [@media(max-height:480px)]:text-xs">
            Développeur full-stack en Tunisie&nbsp;— je construis des sites et des applications qui vendent vraiment
          </p>
          <a
            href="#projects"
            className="group flex shrink-0 items-center gap-3 py-2 text-[0.8rem] text-mist md:text-[0.9rem]"
          >
            Les {projects.length} projets
            <span
              aria-hidden="true"
              className="block h-px w-8 origin-left bg-violet transition-transform duration-300 group-hover:scale-x-150"
            />
          </a>
        </div>
      </div>

      {still ? (
        <div className="flex justify-center py-16">
          <HeroGrid projects={FEATURED} onOpen={open} />
        </div>
      ) : null}

      <Lightbox
        state={viewer}
        onChange={(index) => setViewer((v) => v && { ...v, index })}
        onClose={() => setViewer(null)}
      />
    </section>
  )
}
