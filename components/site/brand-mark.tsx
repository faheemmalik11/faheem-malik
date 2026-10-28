// The logo: an ink dot and an accent triangle that trade places when the enclosing
// `.group` link is hovered or focused. Static at rest, so it reads as a mark, not a hint.
export function BrandMark() {
  return (
    <span aria-hidden className="relative mr-2.5 inline-block h-3 w-[1.15rem] align-[-0.1em]">
      <svg
        viewBox="0 0 10 10"
        className="absolute top-1/2 left-0 size-2.5 -translate-y-1/2 text-ink transition-transform duration-300 ease-out group-hover:translate-x-2 group-focus-visible:translate-x-2"
      >
        <circle cx="5" cy="5" r="4" fill="currentColor" />
      </svg>
      <svg
        viewBox="0 0 10 10"
        className="absolute top-1/2 left-2 size-2.5 -translate-y-1/2 text-accent transition-transform duration-300 ease-out group-hover:-translate-x-2 group-focus-visible:-translate-x-2"
      >
        <path d="M5 1 9.5 9h-9z" fill="currentColor" />
      </svg>
    </span>
  )
}
