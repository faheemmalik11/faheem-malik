
const two = (n: number) => String(n).padStart(2, '0')

/**
 * A case file's ruled header: where it sits in the set, and when. It picks up the accent when an ancestor `group` is hovered or focused.
 */
export function CaseFileStrip({ index, total, year }: { index: number; total: number; year?: number | null }) {
  return (
    <div className="flex items-center gap-4">
      <p className={`label text-ink transition-colors duration-200 group-hover:text-accent group-focus-within:text-accent`}>
        No. {two(index + 1)}
        <span className="text-ink-muted"> / {two(total)}</span>
      </p>
      <span aria-hidden className="h-px flex-1 bg-line" />
      {year ? <p className={`label text-ink-muted`}>{year}</p> : null}
    </div>
  )
}
