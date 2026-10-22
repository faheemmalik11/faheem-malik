import Link from 'next/link'

import { Arrow } from '@/components/primitives/arrow'

/**
 * A chapter marker: its place in the page, its name, a hairline running to the link that
 * opens the full collection. The numbers tie the homepage's chapters into one sequence;
 * they are decoration to assistive technology, which already hears the heading order.
 */
export function ChapterHead({
  index,
  label,
  id,
  href,
  action,
}: {
  index: string
  label: string
  id?: string
  href?: string
  action?: string
}) {
  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <span aria-hidden className="label tabular-nums text-ink-subtle">
        {index}
      </span>
      <h2 id={id} className="label text-ink">
        {label}
      </h2>
      <span aria-hidden className="h-px min-w-6 flex-1 bg-line-strong" />
      {href && action ? (
        <Link href={href} className="btn btn-quiet">
          {action}
          <Arrow />
        </Link>
      ) : null}
    </div>
  )
}
