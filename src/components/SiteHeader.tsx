import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import ContactButton from './ContactButton'

const NAV = [
  { label: 'À propos', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Projets', href: '#projects' },
  { label: 'Contact', href: '#contact' },
]

const ICON_BUTTON =
  '-mr-2 flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-mist transition-opacity duration-200 active:opacity-60 md:hidden'

/** Full-screen nav for phones — the inline links only fit from `md` up. */
function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          id="mobile-menu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex flex-col bg-ink md:hidden"
        >
          <div className="flex items-center justify-between px-5 pt-5">
            <img src="/brand/icon-192.png" alt="borgi.dev" width={36} height={36} className="h-9 w-9" />
            <button type="button" onClick={onClose} aria-label="Fermer le menu" className={ICON_BUTTON}>
              <X size={24} strokeWidth={1.5} />
            </button>
          </div>

          <ul className="flex flex-1 list-none flex-col justify-end gap-1 px-5 pb-10">
            {NAV.map((item, i) => (
              <motion.li
                key={item.href}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 + i * 0.06, duration: 0.35 }}
              >
                <a
                  href={item.href}
                  onClick={onClose}
                  className="display flex min-h-[64px] items-center text-[15vw] text-mist transition-opacity duration-200 active:opacity-60"
                >
                  {item.label}
                </a>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <a
        href="#projects"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-full focus:bg-mist focus:px-5 focus:py-3 focus:text-sm focus:text-ink"
      >
        Passer l&apos;intro, aller aux projets
      </a>

      <motion.nav
        aria-label="Navigation principale"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
        className="grid grid-cols-[1fr_auto] items-center px-5 pt-5 md:grid-cols-[1fr_auto_1fr] md:px-8 md:pt-6"
      >
        <a
          href="#top"
          aria-label="borgi.dev — accueil"
          className="flex w-fit items-center gap-2.5 text-[0.95rem] font-medium tracking-tight text-mist transition-opacity duration-200 hover:opacity-70"
        >
          <img src="/brand/icon-192.png" alt="" width={36} height={36} className="h-9 w-9 max-w-none" />
          borgi.dev
        </a>

        <ul className="hidden list-none items-center gap-7 md:flex">
          {NAV.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="py-2 text-[0.9rem] text-mist/65 transition-colors duration-200 hover:text-mist"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <ContactButton variant="outline" className="hidden justify-self-end md:inline-flex" />

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Ouvrir le menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className={ICON_BUTTON}
        >
          <Menu size={24} strokeWidth={1.5} />
        </button>
      </motion.nav>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  )
}
