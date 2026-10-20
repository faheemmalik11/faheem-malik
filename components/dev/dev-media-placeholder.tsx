/**
 * DEVELOPMENT ONLY — never render this on a production route.
 *
 * Phase 2C fixtures carry structurally valid but fictional Sanity image references, so
 * `urlForImage()` builds a cdn.sanity.io URL that 404s. Rather than pretend those
 * references resolve, layouts under review use this placeholder: a CSS-only tonal block
 * that occupies the real shape of the image.
 *
 * It downloads nothing, generates no asset, adds no dependency, and does not touch the
 * production Sanity image path in `sanity/lib/image.ts`.
 */
type DevMediaPlaceholderProps = {
  /** Short description of what the real image would be, e.g. "Project cover". */
  label?: string
  /** Optional dimensions hint shown alongside the label. */
  note?: string
}

export function DevMediaPlaceholder({ label = 'Image', note }: DevMediaPlaceholderProps) {
  return (
    <div
      aria-hidden
      className="absolute inset-0 flex items-end justify-between gap-4 p-3"
      style={{
        // A quiet diagonal hatch, so a placeholder reads as deliberate rather than
        // as a failed image, and never competes with real content next to it.
        backgroundImage:
          'repeating-linear-gradient(135deg, var(--color-surface) 0 10px, var(--color-surface-strong) 10px 20px)',
      }}
    >
      <span className="label bg-paper/85 px-1.5 py-0.5">{label}</span>
      {note ? <span className="label bg-paper/85 px-1.5 py-0.5">{note}</span> : null}
    </div>
  )
}
