import Link from 'next/link'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ContactForm } from '@/components/site/contact-form'
import { RichText } from '@/components/site/rich-text'
import { WritingList } from '@/components/site/writing-list'
import { socialLinkLabel } from '@/lib/social'
import type { WritingItem } from '@/lib/writing'
import type { JourneyEntry, SiteSettings } from '@/sanity/lib/types'

/** A quiet section opener: label left, a link to the full collection opposite. */
function ChapterHead({ label, href, action }: { label: string; href: string; action: string }) {
  return (
    <div className="grid grid-cols-4 items-baseline gap-x-6 lg:grid-cols-12 lg:gap-x-8">
      <h2 className="label col-span-2 lg:col-span-6">{label}</h2>
      <p className="col-span-2 text-right lg:col-span-6">
        <Link
          href={href}
          className="meta text-ink-muted underline decoration-line decoration-1 underline-offset-[0.25em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
        >
          {action}
        </Link>
      </p>
    </div>
  )
}

/** A short reading index. The full publication lives at /writing. */
export function HomeWriting({ items }: { items: WritingItem[] }) {
  if (!items.length) return null

  return (
    <Section spacing="spacious">
      <Container width="wide">
        <ChapterHead label="Writing" href="/writing" action="All writing" />
        <div className="mt-8 lg:mt-10">
          <WritingList items={items} />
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
    <Section tone="surface" spacing="spacious">
      <Container width="wide">
        <ChapterHead label="Journey" href="/about" action="More about me" />

        <div className="mt-8 grid grid-cols-4 gap-x-6 gap-y-12 lg:mt-12 lg:grid-cols-12 lg:gap-x-8">
          {identity.bio?.length ? (
            <div className="col-span-4 lg:col-span-6">
              <RichText value={identity.bio.slice(0, 1)} />
            </div>
          ) : null}

          {glimpse.length ? (
            <ul className="col-span-4 lg:col-span-5 lg:col-start-8">
              {glimpse.map((entry) => (
                <li
                  key={entry._id}
                  className="grid grid-cols-[6.5rem_1fr] items-baseline gap-x-5 border-t border-line py-4"
                >
                  <span className="meta">{entryYears(entry)}</span>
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
          ) : null}
        </div>
      </Container>
    </Section>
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

  return (
    <Section spacing="spacious" as="section" id="contact">
      <Container width="wide">
        <div className="grid grid-cols-4 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-x-8">
          <div className="col-span-4 lg:col-span-5">
            <h2 className="label">Connection</h2>
            <p className="mt-6 max-w-[18ch] text-display font-medium text-ink">Say hello.</p>
            {identity.email ? (
              <p className="mt-7">
                <a
                  href={`mailto:${identity.email}`}
                  className="text-lead text-accent underline decoration-accent/40 decoration-1 underline-offset-[0.22em] transition-colors duration-150 hover:decoration-accent"
                >
                  {identity.email}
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
                <a
                  href={identity.calLink}
                  target="_blank"
                  rel="noreferrer"
                  className="meta underline decoration-line decoration-1 underline-offset-[0.25em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
                >
                  Or book a short call
                  <span className="sr-only"> (opens the scheduling page in a new tab)</span>
                </a>
              </p>
            ) : null}

            {links.length ? (
              <div className="mt-10">
                <p className="label">Elsewhere</p>
                <ul className="mt-4 space-y-2.5">
                  {links.map((link) => (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-body text-ink-muted underline decoration-line decoration-1 underline-offset-[0.22em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
                      >
                        {socialLinkLabel(link)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {identity.resumeUrl ? (
              <p className="mt-8">
                <a
                  href={identity.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="meta underline decoration-line decoration-1 underline-offset-[0.25em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
                >
                  Résumé (PDF)
                </a>
              </p>
            ) : null}
          </div>

          {/* The form is only offered when a message can actually be delivered; the
              address above remains the fallback either way. */}
          {canSendMessages ? (
            <div className="col-span-4 lg:col-span-6 lg:col-start-7">
              <p className="label">Send a message</p>
              <div className="mt-5">
                <ContactForm />
              </div>
            </div>
          ) : null}
        </div>
      </Container>
    </Section>
  )
}
