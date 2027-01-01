import { ArrowUpRight } from 'lucide-react'

type LiveProjectButtonProps = {
  href?: string
  label?: string
}

export default function LiveProjectButton({ href, label = 'Voir le site' }: LiveProjectButtonProps) {
  const classes =
    'inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start rounded-full border border-mist/30 px-5 text-sm font-medium text-mist transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet sm:text-base'

  if (!href) {
    return (
      <span className={`${classes} cursor-default opacity-40`} aria-disabled="true">
        {label}
      </span>
    )
  }

  return (
    <a href={href} target="_blank" rel="noreferrer" className={`${classes} hover:border-mist hover:bg-mist hover:text-ink`}>
      {label}
      <ArrowUpRight size={16} strokeWidth={1.75} />
    </a>
  )
}
