/**
 * Temporary portrait treatment.
 *
 * The real photograph does not exist yet, and a fictional stand-in would be dishonest,
 * so this is openly a pending plate: a tonal panel with a fine rule grid, crop marks
 * and a mono caption saying what it is waiting for. Pure CSS — no asset to fetch and no
 * Sanity reference to break. It is replaced by the real image as soon as one is
 * uploaded, which the hero already handles.
 */
export function PortraitPlaceholder({ caption = 'Portrait — pending' }: { caption?: string }) {
  return (
    <div className="relative size-full bg-surface">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--color-line) 1px, transparent 1px), linear-gradient(to bottom, var(--color-line) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse 75% 65% at 50% 45%, rgba(0,0,0,0.55), transparent 78%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 75% 65% at 50% 45%, rgba(0,0,0,0.55), transparent 78%)',
        }}
      />
      <span aria-hidden className="absolute left-3 top-3 size-2.5 border-l border-t border-line-strong" />
      <span aria-hidden className="absolute right-3 top-3 size-2.5 border-r border-t border-line-strong" />
      <span aria-hidden className="absolute bottom-3 left-3 size-2.5 border-b border-l border-line-strong" />
      <span aria-hidden className="absolute bottom-3 right-3 size-2.5 border-b border-r border-line-strong" />
      <p className="label absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
        {caption}
      </p>
    </div>
  )
}
