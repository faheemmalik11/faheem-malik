// The logo: an ink circle and an accent triangle, then the name. On a full page load the
// circle rolls in, the triangle tips into place and the name is set letter by letter,
// each rising out of a clipped line, as if typeset.
// The rules live in globals.css (`.brand-*`) under no-preference motion; without
// animation this is simply the finished logo.
export function BrandMark({ name }: { name: string }) {
  return (
    <span className="brand">
      <span aria-hidden className="brand-mark">
        <svg viewBox="0 0 12 12" className="brand-circle size-3 text-ink">
          <circle cx="6" cy="6" r="5.5" fill="currentColor" />
          {/* A notch, so the rotation reads as rolling. */}
          <rect x="5.1" y="1.2" width="1.8" height="3" fill="var(--color-paper)" />
        </svg>
        <svg viewBox="0 0 12 12" className="brand-triangle size-3 text-accent">
          <path d="M6 .8 11.4 10.8H.6z" fill="currentColor" />
        </svg>
      </span>
      <span className="brand-name max-[440px]:sr-only" aria-label={name}>
        {[...name].map((letter, i) => (
          <span
            key={i}
            aria-hidden
            className="brand-letter"
            style={{ '--i': i } as React.CSSProperties}
          >
            {letter === ' ' ? '\u00a0' : letter}
          </span>
        ))}
      </span>
    </span>
  )
}
