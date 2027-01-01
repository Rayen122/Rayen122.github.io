import FadeIn from './FadeIn'

const SERVICES = [
  {
    number: '01',
    name: 'Sites & e-commerce',
    description:
      "Vitrines et boutiques complètes : catalogue, panier, tunnel de commande, paiement à la livraison ou commande WhatsApp. Pensées pour le mobile et pour être trouvées sur Google.",
  },
  {
    number: '02',
    name: 'Applications web',
    description:
      "Next.js et React pour des produits qui vivent après la mise en ligne : espaces clients, tableaux de bord, éditeurs, multilingue arabe / français / anglais.",
  },
  {
    number: '03',
    name: 'Backends & API',
    description:
      "API REST NestJS, base Postgres ou MySQL, authentification JWT avec 2FA, rôles, journal d'audit et back-office pour que le client gère son contenu lui-même.",
  },
  {
    number: '04',
    name: 'Desktop & mobile',
    description:
      "Outils internes en Electron ou en Python, applications Android en Kotlin et Flutter — quand un site ne suffit pas et qu'il faut toucher au système.",
  },
  {
    number: '05',
    name: 'Motion & scroll design',
    description:
      "Expériences défilantes, caméras qui traversent une scène, transitions GSAP et Framer Motion. Le mouvement au service du produit, jamais l'inverse.",
  },
  {
    number: '06',
    name: 'Mise en ligne & maintenance',
    description:
      "Déploiement sur Vercel, Netlify ou hébergement mutualisé OVH, nom de domaine, certificats, sauvegardes et corrections après lancement.",
  },
]

export default function ServicesSection() {
  return (
    <section id="services" className="px-5 pb-16 pt-14 md:px-8 md:pb-24 md:pt-20">
      <div className="mx-auto max-w-[1400px]">
        <FadeIn delay={0} y={40}>
          <h2 className="display mb-12 text-mist md:mb-20" style={{ fontSize: 'clamp(3.6rem, 14vw, 13rem)' }}>
            Services
          </h2>
        </FadeIn>

        <ul className="list-none">
          {SERVICES.map((service) => (
            <FadeIn
              key={service.number}
              as="li"
              y={24}
              className="group grid gap-3 border-t border-mist/15 py-7 last:border-b md:grid-cols-12 md:items-baseline md:gap-8 md:py-9"
            >
              <span className="hidden text-sm tabular-nums text-mist/60 transition-colors duration-300 group-hover:text-violet-light md:col-span-1 md:block">
                {service.number}
              </span>
              <h3
                className="tracking-[-0.04em] text-mist md:col-span-6"
                style={{ fontSize: 'clamp(1.6rem, 3.4vw, 3.2rem)', lineHeight: 1.02 }}
              >
                {service.name}
              </h3>
              <p className="max-w-[58ch] text-[0.95rem] leading-relaxed text-mist/65 md:col-span-5">
                {service.description}
              </p>
            </FadeIn>
          ))}
        </ul>
      </div>
    </section>
  )
}
