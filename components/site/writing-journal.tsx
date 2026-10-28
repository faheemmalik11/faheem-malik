import Link from 'next/link'
import type { ReactNode } from 'react'

import { Arrow } from '@/components/primitives/arrow'
import { MarkdownText } from '@/components/site/markdown-text'
import { writingHref } from '@/components/site/writing-list'
import type { WritingItem } from '@/lib/writing'

const sourceLabels: Record<string, string> = {
  native: 'Essay',
  medium: 'Medium',
  linkedin: 'LinkedIn',
}

/** Bitmap-flavoured small caps for dates and notes. Needs `pixelFont.variable` on an ancestor. */
export const pixel = 'font-[family-name:var(--font-pixel)] text-[1.25rem] leading-none tracking-[0.06em] uppercase'

/** `2025-06-12`: calendar dates are read and printed in UTC so a time zone cannot move them. */
export function isoDate(iso: string) {
  return iso.slice(0, 10)
}

export const entryNumber = (n: number) => `No. ${String(n).padStart(2, '0')}`

/**
 * A full-width rule with its label hung underneath, marking where one part of the page ends
 * and the next begins. It sits on the edge where the background changes, so the change and the
 * line read as one boundary.
 */
export function RuleLabel({ children }: { children: ReactNode }) {
  return (
    <div className="border-t border-line-strong pt-4">
      <p className={`${pixel} text-ink-muted`}>{children}</p>
    </div>
  )
}

/** One quiet line of facts above a title: entry number, date, source, reading time. */
function Meta({ item, number, minutes }: { item: WritingItem; number: number; minutes?: number | null }) {
  const showSource = !(item.hasVideo && item.source === 'native')
  return (
    <p className={`${pixel} flex flex-wrap items-center gap-x-4 gap-y-1 text-ink-muted`}>
      <span className="text-ink transition-colors duration-200 group-hover:text-accent">{entryNumber(number)}</span>
      <time dateTime={isoDate(item.publishedAt)}>{isoDate(item.publishedAt)}</time>
      {showSource ? (
        <span>
          <span aria-hidden className="mr-2 inline-block size-[0.4em] bg-accent align-[0.1em]" />
          {sourceLabels[item.source] ?? item.source}
        </span>
      ) : null}
      {minutes ? <span>{minutes} min read</span> : null}
    </p>
  )
}

/**
 * A video post's thumbnail at 16:9. Crop marks close in around it and the image eases up
 * when the entry is hovered or focused; the whole entry is the link.
 */
function Thumb({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`crop-reveal [--crop-gap:6px] [--crop-size:8px] ${className}`}>
      <div className="relative aspect-video w-full overflow-hidden border border-line-strong bg-surface">
        <div className="absolute inset-0 transition-transform duration-700 ease-(--ease-out) group-hover:scale-[1.04]">{children}</div>
        <span aria-hidden className={`${pixel} absolute bottom-0 left-0 bg-ink px-2.5 py-1.5 text-paper`}>
          &#9654; Video
        </span>
      </div>
    </div>
  )
}

/** One title link whose hit area is the whole entry, with the original's host said aloud. */
function EntryLink({ item, className, children }: { item: WritingItem; className: string; children: ReactNode }) {
  const href = writingHref(item)
  if (!href) return <span className={className}>{children}</span>
  const external = !href.startsWith('/')
  return (
    <Link
      href={href}
      className={`${className} after:absolute after:inset-0 focus-visible:outline-none`}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
      {external ? <span className="sr-only"> (opens on {sourceLabels[item.source]})</span> : null}
    </Link>
  )
}

/** The tint that slides in from the left under an entry on hover or keyboard focus. */
function Tint({ tone }: { tone: 'bg-paper' | 'bg-surface' }) {
  return (
    <span
      aria-hidden
      className={`absolute -inset-x-4 -inset-y-5 -z-10 opacity-0 ${tone} transition-opacity duration-150 group-hover:opacity-100 group-has-[a:focus-visible]:opacity-100 sm:-inset-x-6`}
    />
  )
}

/** The newest entry, given the page: its thumbnail beside the title and standfirst. */
export function JournalLead({
  item,
  number,
  minutes,
  thumb,
}: {
  item: WritingItem
  number: number
  minutes: number | null
  thumb?: ReactNode
}) {
  const href = writingHref(item)
  const external = Boolean(href && !href.startsWith('/'))

  return (
    <article className="group settle relative isolate outline-offset-[1.25rem] has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-accent">
      <Tint tone="bg-paper" />
      <div className={`grid items-center gap-x-12 gap-y-6 ${thumb ? 'lg:grid-cols-12' : ''}`}>
        <div className={`min-w-0 ${thumb ? 'lg:col-span-6 lg:col-start-1 lg:row-start-1' : ''}`}>
          <Meta item={item} number={number} minutes={minutes} />
          <h2 className="mt-4 max-w-[24ch] text-h1 font-medium text-ink">
            <EntryLink
              item={item}
              className="underline decoration-transparent decoration-1 underline-offset-[0.16em] transition-colors duration-200 group-hover:decoration-accent"
            >
              {item.title}
            </EntryLink>
          </h2>
          {item.excerpt ? (
            <p className="mt-5 max-w-[56ch] text-lead text-ink-muted">
              <MarkdownText text={item.excerpt} />
            </p>
          ) : null}
          <p className="label mt-7 inline-flex items-center gap-3 text-ink">
            <span>{external ? `Read on ${sourceLabels[item.source] ?? 'the original site'}` : item.hasVideo ? 'Watch and read' : 'Continue reading'}</span>
            <Arrow direction={external ? 'up-right' : 'right'} className="group-arrow text-accent" />
          </p>
        </div>
        {thumb ? <Thumb className="lg:col-span-6 lg:col-start-7 lg:row-start-1">{thumb}</Thumb> : null}
      </div>
    </article>
  )
}

/** An earlier entry: facts, title and two lines of its standfirst, with its thumbnail beside it. */
export function JournalRow({ item, number, thumb }: { item: WritingItem; number: number; thumb?: ReactNode }) {
  const href = writingHref(item)
  const external = Boolean(href && !href.startsWith('/'))

  return (
    <li className="group settle relative isolate border-t border-line py-8 first:border-t-0 first:pt-0 outline-offset-[0.75rem] has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-accent">
      <Tint tone="bg-surface" />
      <div className="grid items-center gap-x-10 gap-y-4 lg:grid-cols-[1fr_auto]">
        <div className="min-w-0">
          <Meta item={item} number={number} />
          <h3 className="mt-3 max-w-[34ch] text-h2 font-medium text-ink">
            <EntryLink
              item={item}
              className="block underline decoration-transparent decoration-1 underline-offset-[0.16em] transition-[translate,text-decoration-color] duration-300 ease-(--ease-out) group-hover:translate-x-1 group-hover:decoration-accent"
            >
              {item.title}
            </EntryLink>
          </h3>
          {item.excerpt ? (
            <p className="mt-3 line-clamp-2 max-w-[60ch] text-body text-ink-muted">
              <MarkdownText text={item.excerpt} />
            </p>
          ) : null}
        </div>
        {thumb ? (
          <Thumb className="max-w-[18rem] lg:w-64">{thumb}</Thumb>
        ) : href ? (
          <Arrow
            direction={external ? 'up-right' : 'right'}
            className="group-arrow text-ink-subtle transition-[color,transform] group-hover:text-accent max-lg:hidden"
          />
        ) : null}
      </div>
    </li>
  )
}
