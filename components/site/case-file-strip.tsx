import { pixel } from '@/components/site/writing-journal'

const two = (n: number) => String(n).padStart(2, '0')

/**
 * A case file's ruled header: where it sits in the set, and when. Needs `pixelFont.variable`
 * on an ancestor; it picks up the accent when an ancestor `group` is hovered or focused.
 */
export function CaseFileStrip({ index, total, year, ruled = true }: { index: number; total: number; year?: number | null; ruled?: boolean }) {
  return (
    <div className={`flex items-center gap-4 ${ruled ? 'border-t border-line-strong pt-4' : ''}`}>
      <p className={`${pixel} text-ink transition-colors duration-200 group-hover:text-accent group-focus-within:text-accent`}>
        No. {two(index + 1)}
        <span className="text-ink-subtle"> / {two(total)}</span>
      </p>
      <span aria-hidden className="h-px flex-1 bg-line" />
      {year ? <p className={`${pixel} text-ink-muted`}>{year}</p> : null}
    </div>
  )
}
