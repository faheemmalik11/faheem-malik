
import { Arrow } from '@/components/primitives/arrow'
import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ChapterHead } from '@/components/site/chapter-head'
import { CalendlyButton } from '@/components/site/calendly-button'
import { ContactForm } from '@/components/site/contact-form'
import { RichText } from '@/components/site/rich-text'
import { PlatformIcon } from '@/components/site/platform-icon'
import { BlogEntry } from '@/components/site/blog-entry'
import { CinemaPlayer } from '@/components/site/cinema-player'
import { TalkCard } from '@/components/site/talk-card'
import { socialLinkLabel } from '@/lib/social'
import type { WritingItem } from '@/lib/writing'
import type { JourneyEntry, SiteSettings, Talk } from '@/sanity/lib/types'

/** The newest talks in one row, in the order /talks lists them. */
export function HomeTalks({ talks, thumbs = {} }: { talks: Talk[]; thumbs?: Record<string, string> }) {
  if (!talks.length) return null

  return (
    <Section tone="surface" spacing="compact" className="grain" aria-labelledby="home-talks">
      <Container width="wide">
        <ChapterHead label="Talks" id="home-talks" href="/talks" action="All talks" />
        <ul className="mt-6 grid gap-x-8 md:grid-cols-3 lg:mt-8 [&>li]:pb-8 md:[&>li]:pb-0">
          {talks.map((talk) => (
            <TalkCard key={talk._id} talk={talk} thumbUrl={thumbs[talk._id]} heading="h3" />
          ))}
        </ul>
      </Container>
      <CinemaPlayer />
    </Section>
  )
}

/**
 * A short reading list with the work shown, not just named: each entry leads with its
 * thumbnail, which plays right here for videos. The full list lives at /blog.
 */
export function HomeWriting({ items, thumbs = {} }: { items: WritingItem[]; thumbs?: Record<string, string> }) {
  if (!items.length) return null

  return (
    <Section tone="strong" spacing="compact" className="grain" aria-labelledby="home-writing">
      <Container width="wide">
        <ChapterHead label="Blogs" id="home-writing" href="/blog" action="All blogs" />
        <ul className="mt-6 lg:mt-8 lg:-mb-8">
          {items.map((item) => (
            <BlogEntry key={item.id} item={item} thumbUrl={thumbs[item.id]} />
          ))}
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
        <ChapterHead label="Career" id="home-journey" href="/about" action="More about me" />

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
        className="draw-y absolute top-[18px] bottom-0 left-1 w-px bg-linear-to-b from-line-strong from-80% to-transparent sm:left-[calc(7.5rem+1.25rem+4px)]"
      />
      <ul className="lg:-mb-4">
        {entries.map((entry) => (
          <li
            key={entry._id}
            className="grid grid-cols-[9px_1fr] items-start gap-x-5 py-4 first:pt-1 sm:grid-cols-[7.5rem_9px_1fr]"
          >
            <span className="meta col-start-2 row-start-1 sm:col-start-1 sm:mt-[3px]">{entryYears(entry)}</span>
            <span
              aria-hidden
              className={`col-start-1 row-start-1 mt-[6px] size-[9px] rounded-full border sm:col-start-2 sm:mt-[10px] ${
                entry.isCurrent
                  ? 'border-accent bg-accent shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-accent)_15%,transparent)]'
                  : 'border-ink-subtle bg-surface'
              }`}
            />
            <span className="col-start-2 row-start-2 sm:col-start-3 sm:row-start-1">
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
    ...links.map((link) => ({ href: link.url, label: socialLinkLabel(link), platform: link.platform })),
    ...(identity.resumeUrl ? [{ href: identity.resumeUrl, label: 'Résumé (PDF)', platform: 'resume' }] : []),
  ]

  const elsewhereList = elsewhere.length ? (
    <div className="lg:mt-auto">
      <p className="label">Find me</p>
      <ul className="mt-4 border-t border-line">
        {elsewhere.map((link) => (
          <li key={link.href} className="settle group relative border-b border-line">
            <span
              aria-hidden
              className="absolute inset-0 opacity-0 bg-surface transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100"
            />
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="relative flex items-center gap-4 py-3 text-body text-ink-muted transition-colors duration-200 hover:text-ink focus-visible:outline-offset-0 sm:px-1"
            >
              <PlatformIcon platform={link.platform} className="size-5 shrink-0 text-ink" />
              <span className="flex-1">{link.label}</span>
              <span className="sr-only"> (opens in a new tab)</span>
              <Arrow direction="up-right" className="group-arrow text-ink-muted transition-[color,transform] group-hover:text-accent" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : null

  // Scheduling is secondary to a direct message, and only offered when a link is
  // actually configured, so there is never a dead booking button.
  const bookCall = calendlyUrl ? (
    <CalendlyButton url={calendlyUrl} className="btn" cue>
      Book a call
      <span className="sr-only"> (opens the scheduling page)</span>
      <Arrow direction="up-right" />
    </CalendlyButton>
  ) : null

  return (
    <Section spacing="default" as="section" id="contact" className="grain" aria-labelledby="home-connection">
      <Container width="wide">
        <ChapterHead label="Contact" id="home-connection" />

        <div className="mt-10 grid grid-cols-4 gap-x-6 gap-y-14 lg:mt-14 lg:grid-cols-12 lg:gap-x-8">
          <div className="col-span-4 flex flex-col lg:col-span-5">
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

            {!canSendMessages ? <div className="mt-7">{bookCall}</div> : null}

            {canSendMessages && elsewhereList ? <div className="mt-12 lg:mt-auto lg:pt-12">{elsewhereList}</div> : null}
          </div>

          {/* The form is only offered when a message can actually be delivered; the
              address above remains the fallback either way. Without it, the profiles
              take the second column instead of leaving it empty. */}
          {canSendMessages ? (
            <div className="col-span-4 flex flex-col lg:col-span-6 lg:col-start-7">
              <p className="label">Send a message</p>
              <div className="mt-5 flex flex-1 flex-col">
                <ContactForm>{bookCall}</ContactForm>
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
