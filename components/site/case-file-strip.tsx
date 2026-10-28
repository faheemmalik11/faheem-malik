
/**
 * A case file's ruled header: the year it was made.
 */
export function CaseFileStrip({ year }: { year?: number | null }) {
  return (
    <div className="flex items-center gap-4">
      {year ? <p className="label text-ink">{year}</p> : null}
      <span aria-hidden className="h-px flex-1 bg-line" />
    </div>
  )
}
