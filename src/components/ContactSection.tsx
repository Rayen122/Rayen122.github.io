import { Mail, MapPin } from 'lucide-react'
import FadeIn from './FadeIn'
import ContactButton from './ContactButton'

/** lucide dropped brand marks in v1, so the GitHub logo lives here. */
function GithubMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.55v-2.12c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.5 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.14v3.17c0 .3.2.66.8.55A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  )
}

const LINKS = [
  { icon: Mail, label: 'rayenborgi654@gmail.com', href: 'mailto:rayenborgi654@gmail.com' },
  { icon: GithubMark, label: 'github.com/Rayen122', href: 'https://github.com/Rayen122' },
  { icon: MapPin, label: 'Tunis, Tunisie', href: undefined },
]

export default function ContactSection() {
  return (
    <footer id="contact" className="px-5 pb-8 pt-24 md:px-8 md:pt-40" style={{ overflowX: 'clip' }}>
      <FadeIn delay={0} y={40}>
        <h2 className="display whitespace-nowrap text-mist" style={{ fontSize: '16.4vw', marginLeft: '-0.05em' }}>
          Parlons-en
        </h2>
      </FadeIn>

      <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-12 md:items-end md:gap-8">
        <FadeIn delay={0.1} y={20} className="md:col-span-6">
          <p
            className="max-w-[34ch] tracking-[-0.02em] text-mist/80"
            style={{ fontSize: 'clamp(1.15rem, 2vw, 1.75rem)', lineHeight: 1.3 }}
          >
            Un site à refaire, une boutique à lancer, une idée à cadrer ? Écrivez-moi ce que vous avez en tête — je
            réponds avec un plan, un délai et un prix.
          </p>
        </FadeIn>
        <FadeIn delay={0.2} y={20} className="md:col-span-6 md:justify-self-end">
          <ContactButton label="Écrire un message" />
        </FadeIn>
      </div>

      <div className="mt-20 flex flex-col gap-5 border-t border-mist/15 pt-6 text-sm md:mt-28 md:flex-row md:items-center md:justify-between">
        <ul className="flex list-none flex-col gap-4 sm:flex-row sm:gap-8">
          {LINKS.map(({ icon: Icon, label, href }) => {
            const content = (
              <span className="flex items-center gap-2">
                <Icon size={16} />
                {label}
              </span>
            )
            return (
              <li key={label} className="text-mist/65">
                {href ? (
                  <a
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer"
                    className="transition-colors duration-200 hover:text-mist"
                  >
                    {content}
                  </a>
                ) : (
                  content
                )}
              </li>
            )
          })}
        </ul>
        <p className="text-mist/60">© {new Date().getFullYear()} Rayen Borgi</p>
      </div>
    </footer>
  )
}
