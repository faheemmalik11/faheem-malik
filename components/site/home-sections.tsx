import { Arrow } from '@/components/primitives/arrow'
import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ChapterHead } from '@/components/site/chapter-head'
import { ContactForm } from '@/components/site/contact-form'
import { RichText } from '@/components/site/rich-text'
import { WritingList } from '@/components/site/writing-list'
import { socialLinkLabel } from '@/lib/social'
import type { WritingItem } from '@/lib/writing'
import type { JourneyEntry, SiteSettings } from '@/sanity/lib/types'

/** A short reading index. The full publication lives at /writing. */
export function HomeWriting({ items }: { items: WritingItem[] }) {
  if (!items.length) return null

  return (
    <Section tone="strong" spacing="compact" className="grain" aria-labelledby="home-writing">
      <Container width="wide">
        <ChapterHead index="04" label="Writing" id="home-writing" href="/writing" action="All writing" />
        <div className="mt-6 lg:mt-8">
          <WritingList items={items} showExcerpt />
        </div>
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
  const links = identity.socialLinks ?? []
  const hasContact =
    Boolean(identity.email) || links.length > 0 || Boolean(identity.resumeUrl) || Boolean(identity.calLink)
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
              className="absolute inset-0 origin-left scale-x-0 bg-surface transition-transform duration-500 ease-(--ease-out) group-focus-within:scale-x-100 group-hover:scale-x-100"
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
            {identity.calLink ? (
              <p className="mt-7">
                <a href={identity.calLink} target="_blank" rel="noreferrer" className="btn btn-quiet">
                  Or book a short call
                  <span className="sr-only"> (opens the scheduling page in a new tab)</span>
                  <Arrow direction="up-right" />
                </a>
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
