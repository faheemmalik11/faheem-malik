import Image from 'next/image'
import Link from 'next/link'

import { Arrow } from '@/components/primitives/arrow'
import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ChapterHead } from '@/components/site/chapter-head'
import { CalendlyButton } from '@/components/site/calendly-button'
import { ContactForm } from '@/components/site/contact-form'
import { RichText } from '@/components/site/rich-text'
import { formatWritingDate, writingHref } from '@/components/site/writing-list'
import { MarkdownText } from '@/components/site/markdown-text'
import { socialLinkLabel } from '@/lib/social'
import type { WritingItem } from '@/lib/writing'
import type { JourneyEntry, SiteSettings } from '@/sanity/lib/types'

const sourceNames: Record<string, string> = { native: 'the essay', medium: 'Medium', linkedin: 'LinkedIn' }

/**
 * A short reading index with the work shown, not just named: each entry leads with its
 * video thumbnail, then the date, title and the first lines of what it covers, and ends in a
 * plain link saying what you will get. The whole entry is the link. The full publication
 * lives at /writing.
 */
export function HomeWriting({ items, thumbs = {} }: { items: WritingItem[]; thumbs?: Record<string, string> }) {
  if (!items.length) return null

  return (
    <Section tone="strong" spacing="compact" className="grain" aria-labelledby="home-writing">
      <Container width="wide">
        <ChapterHead index="04" label="Writing" id="home-writing" href="/writing" action="All writing" />
        <ul className="mt-6 border-b border-line-strong lg:mt-8">
          {items.map((item) => {
            const href = writingHref(item)
            const external = Boolean(href && !href.startsWith('/'))
            const showThumb = Boolean(item.hasVideo || thumbs[item.id])
            const action = item.hasVideo
              ? 'Watch the video'
              : external
                ? `Read on ${sourceNames[item.source] ?? 'the original site'}`
                : 'Read the essay'

            return (
              <li
                key={item.id}
                className="group relative isolate border-t border-line-strong py-6 outline-offset-4 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-accent lg:py-8"
              >
                <span
                  aria-hidden
                  className="absolute inset-y-0 -inset-x-4 -z-10 opacity-0 bg-surface transition-opacity duration-150 group-hover:opacity-100 group-has-[a:focus-visible]:opacity-100 sm:-inset-x-6"
                />
                <div className="grid gap-x-10 gap-y-5 lg:grid-cols-12 lg:items-center">
                  {showThumb ? (
                    <div className="lg:col-span-4">
                      <div className="relative aspect-video overflow-hidden border border-line-strong bg-surface">
                        {thumbs[item.id] ? (
                          <Image
                            src={thumbs[item.id]}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 28rem, 100vw"
                            className="object-cover transition-transform duration-500 ease-(--ease-out) group-hover:scale-[1.03]"
                          />
                        ) : null}
                        {item.hasVideo ? (
                          <span aria-hidden className="absolute bottom-0 left-0 grid size-11 place-items-center bg-ink text-paper">
                            <svg width="12" height="14" viewBox="0 0 8 9">
                              <path d="M0 0l8 4.5L0 9z" fill="currentColor" />
                            </svg>
                          </span>
                        ) : null}
                      </div>
                    </div>
                  ) : null}

                  <div className={showThumb ? 'lg:col-span-8' : 'lg:col-span-12'}>
                    <p className="meta flex items-center gap-4">
                      <span className="transition-colors duration-200 group-hover:text-ink">{formatWritingDate(item.publishedAt)}</span>
                      <span className="label text-accent">{item.hasVideo ? 'Video' : item.source === 'native' ? 'Essay' : (sourceNames[item.source] ?? item.source)}</span>
                    </p>
                    <h3 className="mt-3 max-w-[30ch] text-h3 font-medium text-ink lg:text-[1.75rem] lg:leading-[1.2]">
                      {href ? (
                        <Link
                          href={href}
                          className="underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-colors duration-200 after:absolute after:inset-0 group-hover:decoration-accent focus-visible:outline-none"
                          {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                        >
                          {item.title}
                          {external ? <span className="sr-only"> (opens on {sourceNames[item.source]})</span> : null}
                        </Link>
                      ) : (
                        item.title
                      )}
                    </h3>
                    {item.excerpt ? (
                      <p className="mt-3 line-clamp-2 max-w-[56ch] text-body text-ink-muted">
                        <MarkdownText text={item.excerpt} />
                      </p>
                    ) : null}
                    {href ? (
                      <p className="label mt-5 inline-flex items-center gap-3 text-ink">
                        <span className="underline decoration-line-strong decoration-1 underline-offset-[0.3em] transition-colors duration-200 group-hover:decoration-accent">
                          {action}
                        </span>
                        <Arrow direction={external ? 'up-right' : 'right'} className="group-arrow text-accent" />
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </Container>
    </Section>
  )
}

const typeLabels: Record<string, string> = {
  experience: 'Role',
  education: 'Education',
  certification: 'Certification',
  course: 'Course',
  award: 'Award',
  milestone: 'Milestone',
}

function entryYears(entry: JourneyEntry) {
  const start = entry.startDate ? new Date(entry.startDate).getFullYear() : null
  const end = entry.isCurrent ? 'Now' : entry.endDate ? new Date(entry.endDate).getFullYear() : null
  if (start && end) return start === end ? `${start}` : `${start} to ${end}`
  return String(start ?? end ?? '')
}

/**
 * A glimpse, not the whole history: the narrative opening plus a compact timeline.
 * /about rewards the curiosity this is meant to create.
 */
export function HomeJourney({
  identity,
  entries,
}: {
  identity: SiteSettings
  entries: JourneyEntry[]
}) {
  if (!identity.bio?.length && entries.length === 0) return null

  const glimpse = entries.slice(0, 4)

  return (
    <Section tone="surface" spacing="compact" className="grain" aria-labelledby="home-journey">
      <Container width="wide">
        <ChapterHead index="05" label="Journey" id="home-journey" href="/about" action="More about me" />

        <div className="mt-10 grid grid-cols-4 gap-x-6 gap-y-12 lg:mt-14 lg:grid-cols-12 lg:gap-x-8">
          {identity.bio?.length ? (
            <div className="col-span-4 lg:col-span-5 [&_p]:text-lead [&_p]:text-ink">
              <RichText value={identity.bio.slice(0, 1)} />
            </div>
          ) : null}

          {glimpse.length ? (
            <Timeline entries={glimpse} />
          ) : null}
        </div>
      </Container>
    </Section>
  )
}

/**
 * A rail with one node per entry. A current role is a filled, ringed node; past ones are
 * open. Where the browser supports scroll-linked animation, the rail draws downward as
 * the list comes into view, the one place on the page where motion stands for time.
 */
function Timeline({ entries }: { entries: JourneyEntry[] }) {
  return (
    <div className="relative col-span-4 lg:col-span-6 lg:col-start-7">
      <span
        aria-hidden
        className="draw-y absolute top-[18px] bottom-0 left-[calc(6.5rem+1.25rem+4px)] w-px bg-linear-to-b from-line-strong from-80% to-transparent sm:left-[calc(7.5rem+1.25rem+4px)]"
      />
      <ul>
        {entries.map((entry) => (
          <li
            key={entry._id}
            className="grid grid-cols-[6.5rem_9px_1fr] items-start gap-x-5 py-4 first:pt-1 sm:grid-cols-[7.5rem_9px_1fr]"
          >
            <span className="meta mt-[3px]">{entryYears(entry)}</span>
            <span
              aria-hidden
              className={`mt-[10px] size-[9px] rounded-full border ${
                entry.isCurrent
                  ? 'border-accent bg-accent shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-accent)_15%,transparent)]'
                  : 'border-ink-subtle bg-surface'
              }`}
            />
            <span>
              <span className="block text-body text-ink">{entry.title}</span>
              {entry.institution ? (
                <span className="meta mt-0.5 block">{entry.institution}</span>
              ) : (
                <span className="label mt-0.5 block">{typeLabels[entry.type] ?? entry.type}</span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * The open door. Deliberately not a conversion block: an address, the places the person
 * can be found, and the résumé if there is one.
 */
export function HomeConnection({
  identity,
  canSendMessages,
}: {
  identity: SiteSettings
  canSendMessages: boolean
}) {
  const calendlyUrl = process.env.NEXT_PUBLIC_CALENDLY_URL
  const links = identity.socialLinks ?? []
  const hasContact =
    Boolean(identity.email) || links.length > 0 || Boolean(identity.resumeUrl) || Boolean(calendlyUrl)
  if (!hasContact) return null

  // Profiles and the résumé share one treatment: rows that leave the site.
  const elsewhere = [
    ...links.map((link) => ({ href: link.url, label: socialLinkLabel(link) })),
    ...(identity.resumeUrl ? [{ href: identity.resumeUrl, label: 'Résumé (PDF)' }] : []),
  ]

  const elsewhereList = elsewhere.length ? (
    <div>
      <p className="label">Elsewhere</p>
      <ul className="mt-4 border-t border-line">
        {elsewhere.map((link) => (
          <li key={link.href} className="group relative border-b border-line">
            <span
              aria-hidden
              className="absolute inset-0 opacity-0 bg-surface transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100"
            />
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="relative flex items-center justify-between gap-4 py-3 text-body text-ink-muted transition-colors duration-200 hover:text-ink focus-visible:outline-offset-0 sm:px-1"
            >
              {link.label}
              <span className="sr-only"> (opens in a new tab)</span>
              <Arrow direction="up-right" className="group-arrow text-ink-subtle transition-[color,transform] group-hover:text-accent" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : null

  return (
    <Section spacing="default" as="section" id="contact" className="grain" aria-labelledby="home-connection">
      <Container width="wide">
        <ChapterHead index="06" label="Connection" id="home-connection" />

        <div className="mt-10 grid grid-cols-4 gap-x-6 gap-y-14 lg:mt-14 lg:grid-cols-12 lg:gap-x-8">
          <div className="col-span-4 lg:col-span-5">
            <p className="max-w-[18ch] text-display font-medium text-ink">Let&rsquo;s discuss your project.</p>
            {identity.email ? (
              <p className="mt-7">
                <a
                  href={`mailto:${identity.email}`}
                  className="group inline-flex items-center gap-3 text-lead text-accent underline decoration-accent/40 decoration-1 underline-offset-[0.22em] transition-colors duration-150 hover:text-accent-strong hover:decoration-accent"
                >
                  {identity.email}
                  <Arrow className="group-arrow" />
                </a>
              </p>
            ) : null}
            {identity.availability === 'open' || identity.availability === 'selective' ? (
              <p className="mt-5 max-w-reading text-body text-ink-muted">
                Open to the right kind of work. A short note about what you are building is
                the best way to start.
              </p>
            ) : null}

            {/* Scheduling is secondary to a direct message, and only offered when a link
                is actually configured, so there is never a dead booking button. */}
            {calendlyUrl ? (
              <p className="mt-7">
                <CalendlyButton url={calendlyUrl} className="btn btn-quiet">
                  Or book a short call
                  <span className="sr-only"> (opens the scheduling page)</span>
                  <Arrow direction="up-right" />
                </CalendlyButton>
              </p>
            ) : null}

            {canSendMessages && elsewhereList ? <div className="mt-12">{elsewhereList}</div> : null}
          </div>

          {/* The form is only offered when a message can actually be delivered; the
              address above remains the fallback either way. Without it, the profiles
              take the second column instead of leaving it empty. */}
          {canSendMessages ? (
            <div className="col-span-4 lg:col-span-6 lg:col-start-7">
              <p className="label">Send a message</p>
              <div className="mt-5">
                <ContactForm />
              </div>
            </div>
          ) : elsewhereList ? (
            <div className="col-span-4 lg:col-span-5 lg:col-start-8 lg:pt-3">{elsewhereList}</div>
          ) : null}
        </div>
      </Container>
    </Section>
  )
}
