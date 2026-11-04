import Link from 'next/link'

import { Arrow } from '@/components/primitives/arrow'

/**
 * A section heading with a hairline running to the link that opens the full collection.
 */
export function ChapterHead({
  label,
  id,
  href,
  action,
}: {
  label: string
  id?: string
  href?: string
  action?: string
}) {
  return (
    <div className="settle relative flex items-center gap-3 sm:gap-4">
      <span aria-hidden className="dot-field dot-field-head" />
      <h2 id={id} className="label relative text-ink">
        {label}
      </h2>
      <span aria-hidden className="draw-x h-px min-w-6 flex-1 bg-line-strong" />
      {href && action ? (
        <Link href={href} className="btn btn-quiet" data-cue>
          {action}
          <Arrow />
        </Link>
      ) : null}
    </div>
  )
}
