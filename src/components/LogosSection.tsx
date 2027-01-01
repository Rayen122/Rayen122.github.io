import FadeIn from './FadeIn'

const LOGOS = [
  { name: 'ISP Automation', src: '/logos/isp-automation.webp', bg: '#ffffff' },
  { name: 'Calyrox', src: '/logos/calyrox-logo.webp', bg: '#0b0d0f' },
]

export default function LogosSection() {
  return (
    <section className="mx-auto grid max-w-[1464px] gap-8 px-5 pt-20 md:grid-cols-12 md:px-8 md:pt-28">
      <FadeIn delay={0} y={20} className="md:col-span-3">
        <h2 className="text-lg text-mist/60">Logos que j&apos;ai conçus</h2>
      </FadeIn>

      <div className="flex flex-col gap-3 sm:flex-row md:col-span-9">
        {LOGOS.map((logo, i) => (
          <FadeIn key={logo.name} delay={0.1 + i * 0.1} y={20} className="flex-1">
            <div
              className="flex h-[150px] items-center justify-center rounded-lg px-8 ring-1 ring-inset ring-white/10 md:h-[220px]"
              style={{ backgroundColor: logo.bg }}
            >
              <img
                src={logo.src}
                alt={`Logo ${logo.name}`}
                className="max-h-[70px] w-auto max-w-full object-contain md:max-h-[96px]"
              />
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  )
}
