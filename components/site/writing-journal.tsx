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

/** The notebook margin: small facts about an entry, set apart by a ruled edge with ticks. */
export function Margin({ item, number, minutes }: { item: WritingItem; number: number; minutes?: number | null }) {
  return (
    <dl className={`${pixel} relative flex flex-wrap gap-x-5 gap-y-2 text-ink-muted lg:block lg:space-y-3 lg:border-r lg:border-line-strong lg:pr-6`}>
      <div className="text-ink">
        <dt className="sr-only">Entry</dt>
        <dd className="transition-colors duration-200 group-hover:text-accent">{entryNumber(number)}</dd>
      </div>
      <div>
        <dt className="sr-only">Published</dt>
        <dd>
          <time dateTime={isoDate(item.publishedAt)}>{isoDate(item.publishedAt)}</time>
        </dd>
      </div>
      {item.hasVideo && item.source === 'native' ? null : (
        <div>
          <dt className="sr-only">Source</dt>
          <dd>
            <span aria-hidden className="mr-2 inline-block size-[0.4em] bg-accent align-[0.1em]" />
            {sourceLabels[item.source] ?? item.source}
          </dd>
        </div>
      )}
      {item.hasVideo ? (
        <div>
          <dt className="sr-only">Format</dt>
          <dd className="text-accent">
            <span aria-hidden className="mr-2">&#9654;</span>
            Video
          </dd>
        </div>
      ) : null}
      {minutes ? (
        <div>
          <dt className="sr-only">Reading time</dt>
          <dd>{minutes} min read</dd>
        </div>
      ) : null}
      {item.tags?.length ? (
        <div className="max-lg:hidden">
          <dt className="sr-only">Tags</dt>
          <dd className="space-y-1.5">
            {item.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="block text-ink-subtle">
                #{tag}
              </span>
            ))}
          </dd>
        </div>
      ) : null}
      {/* Ruler ticks leaving the margin's edge. */}
      <span
        aria-hidden
        className="absolute top-0 bottom-0 left-full w-[5px] bg-[repeating-linear-gradient(to_bottom,var(--color-line-strong)_0_1px,transparent_1px_8px)] max-lg:hidden"
      />
    </dl>
  )
}

/**
 * A video post's thumbnail at a modest 16:9, with a small VIDEO tab on its corner. It sits
 * after the words it belongs to and is capped in width, so it leads into the entry without
 * outweighing it.
 */
function Thumb({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative aspect-video w-full overflow-hidden border border-line-strong bg-surface ${className}`}>
      <div className="absolute inset-0 transition-transform duration-700 ease-(--ease-out) group-hover:scale-[1.03]">{children}</div>
      <span aria-hidden className={`${pixel} absolute bottom-0 left-0 bg-ink px-2.5 py-1.5 text-paper`}>
        &#9654; Video
      </span>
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
      className={`absolute -inset-x-4 -inset-y-5 -z-10 origin-left scale-x-0 ${tone} transition-transform duration-500 ease-(--ease-out) group-hover:scale-x-100 group-has-[a:focus-visible]:scale-x-100 sm:-inset-x-6`}
    />
  )
}

/**
 * The newest entry, given the page: title, its standfirst and the opening of the piece,
 * fading out where the reading continues. The whole entry is the link.
 */
export function JournalLead({
  item,
  number,
  opening,
  minutes,
  thumb,
}: {
  item: WritingItem
  number: number
  opening: string[]
  minutes: number | null
  thumb?: ReactNode
}) {
  const href = writingHref(item)
  const external = Boolean(href && !href.startsWith('/'))

  return (
    <article className="group relative isolate outline-offset-[1.25rem] has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-accent">
      <Tint tone="bg-paper" />
      <div className="grid gap-x-10 gap-y-5 lg:grid-cols-[11rem_1fr] xl:gap-x-14">
        <Margin item={item} number={number} minutes={minutes} />

        <div className="min-w-0">
          <h2 className="max-w-[26ch] text-h1 font-medium text-ink">
            <EntryLink
              item={item}
              className="underline decoration-line-strong decoration-1 underline-offset-[0.16em] transition-colors duration-200 group-hover:decoration-accent"
            >
              {item.title}
            </EntryLink>
          </h2>

          {item.excerpt ? (
            <p className="mt-5 max-w-[60ch] text-lead text-ink-muted">
              <MarkdownText text={item.excerpt} />
            </p>
          ) : null}

          {thumb || opening.length ? (
            <div className={`mt-6 grid gap-6 ${thumb && opening.length ? 'xl:grid-cols-[minmax(0,22rem)_1fr] xl:items-start' : ''}`}>
              {thumb ? <Thumb className="max-w-[28rem]">{thumb}</Thumb> : null}
              {opening.length ? (
                <div className="max-h-[10.5rem] max-w-[62ch] space-y-4 overflow-hidden border-l-2 border-line-strong pl-5 text-body text-ink [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
                  {opening.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          <p className="label mt-7 inline-flex items-center gap-3 text-ink">
            <span className="underline decoration-line-strong decoration-1 underline-offset-[0.3em] transition-colors duration-200 group-hover:decoration-accent">
              {external ? `Read on ${sourceLabels[item.source] ?? 'the original site'}` : 'Continue reading'}
            </span>
            <Arrow direction={external ? 'up-right' : 'right'} className="group-arrow text-accent" />
          </p>
        </div>
      </div>
    </article>
  )
}

/** An earlier entry: the same margin, a smaller title and two lines of its standfirst. */
export function JournalRow({ item, number, thumb }: { item: WritingItem; number: number; thumb?: ReactNode }) {
  const href = writingHref(item)
  const external = Boolean(href && !href.startsWith('/'))

  return (
    <li className="group relative isolate border-t border-line py-7 first:border-t-0 first:pt-0 outline-offset-[0.75rem] has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-accent">
      <Tint tone="bg-surface" />
      <div className="grid gap-x-10 gap-y-3 lg:grid-cols-[11rem_1fr_auto] xl:gap-x-14">
        <Margin item={{ ...item, tags: undefined }} number={number} />
        <div className="min-w-0">
          <h3 className="max-w-[34ch] text-h2 font-medium text-ink">
            <EntryLink
              item={item}
              className="block underline decoration-transparent decoration-1 underline-offset-[0.16em] transition-[translate,text-decoration-color] duration-300 ease-(--ease-out) group-hover:translate-x-1 group-hover:decoration-accent"
            >
              {item.title}
            </EntryLink>
          </h3>
          {item.excerpt ? (
            <p className="mt-2 line-clamp-2 max-w-[60ch] text-body text-ink-muted">
              <MarkdownText text={item.excerpt} />
            </p>
          ) : null}
        </div>
        {thumb ? (
          <Thumb className="max-w-[16rem] lg:w-44">{thumb}</Thumb>
        ) : href ? (
          <Arrow
            direction={external ? 'up-right' : 'right'}
            className="group-arrow self-start text-ink-subtle transition-[color,transform] group-hover:text-accent max-lg:hidden"
          />
        ) : null}
      </div>
    </li>
  )
}
