import Image from 'next/image'

import { Arrow } from '@/components/primitives/arrow'
import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ChapterHead } from '@/components/site/chapter-head'
import { MarkdownText } from '@/components/site/markdown-text'
import { TestimonialRail } from '@/components/site/testimonial-rail'
import type { Testimonial } from '@/sanity/lib/types'

export type TestimonialItem = { testimonial: Testimonial; avatarUrl?: string | null }

const sourceLabels: Record<string, string> = {
  upwork: 'Upwork',
  linkedin: 'LinkedIn',
  email: 'By email',
  direct: 'Shared directly',
}

// Review dates are calendar dates, so they are read and printed in UTC to keep a
// visitor's time zone from moving them into the previous month.
const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })

function reviewMonth(date?: string) {
  if (!date) return null
  const parsed = new Date(`${date}T00:00:00Z`)
  return Number.isNaN(parsed.getTime()) ? null : monthYear.format(parsed)
}

function initials(name: string) {
  const words = name.trim().split(/\s+/)
  return `${words[0]?.[0] ?? ''}${words.length > 1 ? words[words.length - 1][0] : ''}`.toUpperCase()
}

function sourceLabel(testimonial: Testimonial) {
  const known = testimonial.sourcePlatform ? sourceLabels[testimonial.sourcePlatform] : undefined
  if (known) return known
  if (!testimonial.sourceUrl) return null
  try {
    return new URL(testimonial.sourceUrl).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

/** Five outline stars with a filled copy clipped to the score, so 4.9 reads as 4.9. */
function Rating({ value }: { value: number }) {
  const stars = (filled: boolean) => (
    <span className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width="11" height="11" viewBox="0 0 12 12" className="shrink-0">
          <path
            d="M6 .9l1.55 3.2 3.5.48-2.55 2.43.63 3.48L6 8.83 2.87 10.5l.63-3.48L.95 4.58l3.5-.48z"
            fill={filled ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  )
  const score = Math.min(5, Math.max(0, value))
  return (
    <p className="flex items-center gap-2.5">
      <span aria-hidden className="relative text-line-strong">
        {stars(false)}
        <span className="absolute inset-y-0 left-0 overflow-hidden text-accent" style={{ width: `${(score / 5) * 100}%` }}>
          {stars(true)}
        </span>
      </span>
      <span className="label tabular-nums text-ink" aria-hidden>
        {score.toFixed(1)}
      </span>
      <span className="sr-only">Rated {score} out of 5</span>
    </p>
  )
}

function TestimonialCard({ item, count }: { item: TestimonialItem; count: number }) {
  const { testimonial, avatarUrl } = item
  const role = [testimonial.authorTitle, testimonial.company].filter(Boolean).join(' · ')
  const source = sourceLabel(testimonial)
  const date = reviewMonth(testimonial.reviewDate)
  // Size follows length, so a one-line note does not sit in small type and a long review
  // does not shout. A single short quote gets the whole row and a larger voice.
  const long = testimonial.content.length > 220
  const textSize = count === 1 && !long ? 'text-h3' : long ? 'text-body' : 'text-lead'

  return (
    <figure className="flex flex-col">
      <div className="flex items-start justify-between gap-4">
        <span aria-hidden className="-mt-2 h-9 font-serif text-[4rem] leading-none text-accent italic">
          &ldquo;
        </span>
        {typeof testimonial.rating === 'number' ? <Rating value={testimonial.rating} /> : null}
      </div>

      <blockquote className={`mt-4 max-w-reading text-ink ${textSize}`}>
        <p className="whitespace-pre-line">
          <MarkdownText text={testimonial.content} />
        </p>
      </blockquote>

      <figcaption className="pt-8">
        <div className="flex items-center gap-3.5 border-t border-line pt-5">
          <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line-strong bg-surface">
            {avatarUrl ? (
              <Image src={avatarUrl} alt="" fill sizes="40px" className="object-cover" />
            ) : (
              <span aria-hidden className="font-mono text-[12px] tracking-[0.04em] text-ink-muted">
                {initials(testimonial.authorName)}
              </span>
            )}
          </span>
          <span className="min-w-0">
            <span className="block text-small font-medium text-ink">{testimonial.authorName}</span>
            {role ? <span className="meta block text-[13px]">{role}</span> : null}
          </span>
        </div>

        {source || date ? (
          <p className="label mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
            {source ? (
              testimonial.sourceUrl ? (
                <a
                  href={testimonial.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 text-ink-muted underline decoration-line decoration-1 underline-offset-[0.3em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
                >
                  {source}
                  <span className="sr-only"> (opens the original review in a new tab)</span>
                  <Arrow direction="up-right" className="group-arrow" />
                </a>
              ) : (
                <span>{source}</span>
              )
            ) : null}
            {source && date ? <span aria-hidden className="text-line-strong">·</span> : null}
            {date ? <span className="text-ink-subtle">{date}</span> : null}
          </p>
        ) : null}
      </figcaption>
    </figure>
  )
}

// On wide screens columns stretch so the dividing hairlines run the full height; on
// phones, where one long review would otherwise draw a tall empty divider beside a short
// one, each column is only as tall as its quote. Author lines always follow their quote.
// Columns per row by count: one quote gets a reading measure, two split the row, three or
// more sit in thirds and the row scrolls. On phones every quote is most of the width,
// with the next one showing at the edge to say there is more.
const widths: Record<number, string> = {
  1: 'w-full max-w-text',
  2: 'w-[86%] sm:w-1/2',
}
const defaultWidth = 'w-[86%] sm:w-1/2 lg:w-1/3'

/**
 * What people the work was for have said, in their words and with where they said it.
 * A row of hairline-divided columns rather than cards, matching the page's other lists.
 */
export function Testimonials({ items }: { items: TestimonialItem[] }) {
  if (!items.length) return null

  const width = widths[items.length] ?? defaultWidth

  return (
    <Section spacing="compact" className="grain" aria-labelledby="home-testimonials">
      <Container width="wide">
        <ChapterHead index="03" label="Testimonials" id="home-testimonials" />

        <div className="mt-10 lg:mt-14">
          <TestimonialRail count={items.length}>
            <ul className="flex items-start lg:items-stretch">
              {items.map((item) => (
                <li
                  key={item.testimonial._id}
                  className={`shrink-0 snap-start border-l border-line px-6 first:border-l-0 first:pl-0 lg:px-10 ${width}`}
                >
                  <TestimonialCard item={item} count={items.length} />
                </li>
              ))}
            </ul>
          </TestimonialRail>
        </div>
      </Container>
    </Section>
  )
}
