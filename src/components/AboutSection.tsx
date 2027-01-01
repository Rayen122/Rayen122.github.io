import FadeIn from './FadeIn'
import AnimatedText from './AnimatedText'
import ContactButton from './ContactButton'

const ABOUT_TEXT =
  "Je développe des sites et des applications pour des marques tunisiennes qui vendent en ligne : boutiques, vitrines, back-offices et API. Front soigné, backend qui tient la charge, et une mise en ligne qui va jusqu'au bout — hébergement, SEO et suivi compris."

export default function AboutSection() {
  return (
    <section id="about" className="px-5 pb-20 pt-28 md:px-8 md:pb-32 md:pt-44">
      <div className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-12 md:gap-8">
        <FadeIn y={24} className="md:col-span-3">
          <h2 className="text-lg text-mist/60 md:pt-3">À propos</h2>
        </FadeIn>

        <div className="flex flex-col items-start gap-12 md:col-span-9 md:gap-16">
          <AnimatedText
            text={ABOUT_TEXT}
            className="tracking-[-0.03em] text-mist"
            style={{ fontSize: 'clamp(1.65rem, 3.6vw, 3.4rem)', lineHeight: 1.12 }}
          />
          <FadeIn delay={0.1} y={20}>
            <ContactButton />
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
