import Link from 'next/link'

/**
 * Contextual return link, placed at the top of a page so there is always a visible way
 * back without relying on the browser's own history. An ordinary link, not a back
 * button: the destination is fixed and shareable.
 */
export function ReturnLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group label inline-flex items-center gap-2 transition-colors duration-150 hover:text-ink"
    >
      <span
        aria-hidden
        className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5"
      >
        ←
      </span>
      <span className="underline decoration-transparent decoration-1 underline-offset-[0.3em] transition-colors duration-200 group-hover:decoration-accent group-focus-visible:decoration-accent">
        {label}
      </span>
    </Link>
  )
}
