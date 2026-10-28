// The logo: the name, followed by an ink circle and an accent triangle. On a full page
// load the pair rolls out from the left in chunky pixel steps and the name is uncovered
// behind them. The rules live in globals.css (`.brand-*`), under no-preference motion;
// without animation this is simply the finished logo.
export function BrandMark({ name }: { name: string }) {
  return (
    <span className="brand">
      <span className="brand-name">{name}</span>
      <span aria-hidden className="brand-roll">
        <svg viewBox="0 0 10 10" className="brand-circle size-2.5 text-ink">
          <circle cx="5" cy="5" r="4.5" fill="currentColor" />
          {/* A notch, so the rotation reads as rolling. */}
          <rect x="4.2" y="0.8" width="1.6" height="2.6" fill="var(--color-paper)" />
        </svg>
        <svg viewBox="0 0 10 10" className="brand-triangle size-2.5 text-accent">
          <path d="M5 1 9.5 9h-9z" fill="currentColor" />
        </svg>
      </span>
    </span>
  )
}
