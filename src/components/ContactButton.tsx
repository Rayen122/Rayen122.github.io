type ContactButtonProps = {
  label?: string
  href?: string
  className?: string
  /** 'solid' is the main call to action; 'outline' is the quiet one in the header. */
  variant?: 'solid' | 'outline'
}

const VARIANTS = {
  solid: 'min-h-[52px] gap-3 bg-mist px-7 text-base text-ink hover:bg-violet hover:text-white',
  outline: 'min-h-[40px] gap-2.5 border border-mist/30 px-4 text-[0.9rem] text-mist hover:border-mist',
}

export default function ContactButton({
  label = 'Me contacter',
  href = 'mailto:rayenborgi654@gmail.com',
  className = '',
  variant = 'solid',
}: ContactButtonProps) {
  return (
    <a
      href={href}
      className={`group inline-flex shrink-0 items-center justify-center rounded-full font-medium tracking-tight transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet active:scale-[0.98] ${VARIANTS[variant]} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full bg-violet transition-colors duration-300 ${variant === 'solid' ? 'group-hover:bg-white' : ''}`}
      />
      {label}
    </a>
  )
}
