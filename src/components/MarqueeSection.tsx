import { useEffect, useRef, useState } from 'react'

const SHOTS = [
  'raisstore-1', 'farhty-1', 'calyrox-1', 'isp-1', 'hydro-1', 'palvina-1',
  'mayastyle-1', 'sashastyle-1', 'parfum-1', 'autocar-1', 'resto-1', 'rodayne-1',
  'jiji-1', 'raisstore-2', 'farhty-2', 'calyrox-2', 'hydro-2', 'palvina-2',
  'isp-2', 'mayastyle-2', 'sashastyle-2', 'parfum-2', 'autocar-2', 'resto-2',
  'rodayne-2', 'raisstore-3', 'farhty-3', 'calyrox-3', 'hydro-3', 'palvina-3',
  'isp-3', 'mayastyle-3', 'sashastyle-3', 'parfum-3', 'autocar-3', 'resto-3',
].map((n) => `/shots/${n}.webp`)

const HALF = Math.ceil(SHOTS.length / 2)
const ROW_ONE = SHOTS.slice(0, HALF)
const ROW_TWO = SHOTS.slice(HALF)

function Row({ items, direction, offset }: { items: string[]; direction: 1 | -1; offset: number }) {
  const tripled = [...items, ...items, ...items]

  return (
    <div
      className="flex gap-2 sm:gap-3"
      style={{ transform: `translateX(${direction * (offset - 200)}px)`, willChange: 'transform' }}
    >
      {tripled.map((src, i) => (
        <img
          key={`${src}-${i}`}
          src={src}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="h-[130px] w-[205px] max-w-none shrink-0 rounded-xl object-cover object-top sm:h-[180px] sm:w-[285px] sm:rounded-2xl md:h-[225px] md:w-[350px] lg:h-[270px] lg:w-[420px]"
        />
      ))}
    </div>
  )
}

export default function MarqueeSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current
      if (!el) return
      const sectionTop = el.getBoundingClientRect().top + window.scrollY
      setOffset((window.scrollY - sectionTop + window.innerHeight) * 0.3)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      aria-hidden="true"
      className="flex flex-col gap-3 bg-[#0C0C0C] pb-10 pt-24 sm:pt-32 md:pt-40"
      style={{ overflowX: 'clip' }}
    >
      <Row items={ROW_ONE} direction={1} offset={offset} />
      <Row items={ROW_TWO} direction={-1} offset={offset} />
    </section>
  )
}
