import Link from 'next/link'

import type { WritingItem } from '@/lib/writing'
import { MarkdownText } from '@/components/site/markdown-text'

const sourceLabels: Record<string, string> = {
  native: 'Essay',
  medium: 'Medium',
  linkedin: 'LinkedIn',
}

const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' })

export function formatWritingDate(iso: string) {
  const parsed = new Date(iso)
  return Number.isNaN(parsed.getTime()) ? '' : monthYear.format(parsed)
}

/**
 * Where a piece of writing lives. Native articles get a route here; anything published
 * elsewhere links out to its original, so the source is preserved rather than
 * republished.
 */
export function writingHref(item: WritingItem) {
  if (item.source === 'native' && item.slug) return `/posts/${item.slug}`
  return item.url ?? null
}

function WritingLink({
  item,
  className,
  children,
}: {
  item: WritingItem
  className: string
  children: React.ReactNode
}) {
  const href = writingHref(item)
  if (!href) return <span className={className}>{children}</span>

  const external = !href.startsWith('/')
  return (
    <Link
      href={href}
      className={className}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
      {external ? <span className="sr-only"> (opens on {sourceLabels[item.source]})</span> : null}
    </Link>
  )
}

/**
 * A reading index rather than a grid of cards: hairline rows, the date and source as
 * quiet mono metadata, the title carrying the weight. Organised by content, not by
 * platform — the source is attribution, never a filter.
 */
export function WritingList({ items, showExcerpt = false }: { items: WritingItem[]; showExcerpt?: boolean }) {
  if (!items.length) return null

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id} className="group border-t border-line">
          <div className="grid grid-cols-4 items-baseline gap-x-5 gap-y-1 py-6 lg:grid-cols-12 lg:gap-x-8">
            <span className="meta col-span-2 lg:col-span-2">{formatWritingDate(item.publishedAt)}</span>
            <div className="col-span-4 lg:col-span-7">
              <h3 className="max-w-[34ch] text-h3 font-medium text-ink">
                <WritingLink
                  item={item}
                  className="underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-accent group-hover:decoration-accent"
                >
                  {item.title}
                </WritingLink>
              </h3>
              {showExcerpt && item.excerpt ? (
                <p className="mt-3 max-w-reading text-body text-ink-muted"><MarkdownText text={item.excerpt} /></p>
              ) : null}
            </div>
            <span className="label col-span-2 lg:col-span-2 lg:text-right">
              {sourceLabels[item.source] ?? item.source}
            </span>
          </div>
        </li>
      ))}
    </ul>
  )
}
