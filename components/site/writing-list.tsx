import Link from 'next/link'

import type { WritingItem } from '@/lib/writing'
import { Arrow } from '@/components/primitives/arrow'
import { MarkdownText } from '@/components/site/markdown-text'

const sourceLabels: Record<string, string> = {
  native: 'Blog post',
  medium: 'Medium',
  linkedin: 'LinkedIn',
}

const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' })

export function formatWritingDate(iso: string) {
  const parsed = new Date(iso)
  return Number.isNaN(parsed.getTime()) ? '' : monthYear.format(parsed)
}

const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export function formatWritingDateLong(iso: string) {
  const parsed = new Date(iso)
  return Number.isNaN(parsed.getTime()) ? '' : longDate.format(parsed)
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
 *
 * The whole row is the link's hit area (a stretched pseudo-element on the title link, so
 * there is still exactly one link per entry). Hover or focus draws a tint under the row
 * from the left, steps the title in and brings up the arrow; leaving the site says so with
 * an up-right arrow.
 */
export function WritingList({ items, showExcerpt = false }: { items: WritingItem[]; showExcerpt?: boolean }) {
  if (!items.length) return null

  return (
    <ul className="border-b border-line">
      {items.map((item) => {
        const href = writingHref(item)
        const external = Boolean(href && !href.startsWith('/'))
        return (
          <li key={item.id} className="group relative border-t border-line">
            {href ? (
              <span
                aria-hidden
                className="absolute inset-y-0 -inset-x-3 opacity-0 bg-surface transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 sm:-inset-x-4"
              />
            ) : null}
            <div className="relative grid grid-cols-4 items-baseline gap-x-5 gap-y-1 py-6 lg:grid-cols-12 lg:gap-x-8">
              <span className="meta col-span-2 transition-colors duration-200 group-hover:text-ink lg:col-span-2">
                {formatWritingDate(item.publishedAt)}
              </span>
              <div className="col-span-4 lg:col-span-7">
                <h3 className="max-w-[34ch] text-h3 font-medium text-ink lg:text-title">
                  {/* The shift lives on an inner span: a transform on any ancestor of the
                      link would shrink its stretched hit area to that ancestor. Block, not
                      inline-block, so the row still aligns on the title's first line. */}
                  <WritingLink item={item} className="block after:absolute after:inset-0">
                    <span className="block underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-[translate,text-decoration-color] duration-300 ease-(--ease-out) group-hover:translate-x-1 group-hover:decoration-accent group-focus-within:translate-x-1">
                      {item.title}
                    </span>
                  </WritingLink>
                </h3>
                {showExcerpt && item.excerpt ? (
                  <p className="mt-3 line-clamp-2 max-w-[56ch] text-body text-ink-muted"><MarkdownText text={item.excerpt} /></p>
                ) : null}
              </div>
              <span className="label col-span-2 mt-3 flex items-center gap-3 lg:col-span-3 lg:mt-0 lg:justify-end">
                {item.hasVideo ? (
                  <>
                    <svg aria-hidden width="8" height="9" viewBox="0 0 8 9" className="text-accent">
                      <path d="M0 0l8 4.5L0 9z" fill="currentColor" />
                    </svg>
                    Video
                  </>
                ) : (
                  (sourceLabels[item.source] ?? item.source)
                )}
                {href ? (
                  <Arrow
                    direction={external ? 'up-right' : 'right'}
                    className="group-arrow text-ink-muted transition-[color,transform] group-hover:text-accent"
                  />
                ) : null}
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
