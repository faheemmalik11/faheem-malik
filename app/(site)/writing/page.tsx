import Image from 'next/image'
import type { PortableTextBlock } from 'next-sanity'
import type { ReactNode } from 'react'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ReturnLink } from '@/components/site/return-link'
import { pixelFont } from '@/components/site/pixel-font'
import {
  JournalLead,
  JournalRow,
  RuleLabel,
  isoDate,
  pixel,
} from '@/components/site/writing-journal'
import { buildMetadata } from '@/lib/seo'
import { getIdentity, getNativePost, getWritingItems, usingFixtures } from '@/lib/dev-content'
import type { WritingItem } from '@/lib/writing'

export async function generateMetadata() {
  const identity = await getIdentity()
  return buildMetadata(
    {
      path: '/writing',
      title: 'Writing',
      description: 'Essays written here, alongside pieces published elsewhere.',
    },
    identity,
  )
}

const WORDS_PER_MINUTE = 220
const OPENING_CHARS = 620

/** Plain text of a post's ordinary paragraphs, in order. Headings, code and images are skipped. */
function paragraphsOf(body: PortableTextBlock[] | undefined) {
  return (body ?? [])
    .filter((block) => block._type === 'block' && (!block.style || block.style === 'normal') && !block.listItem)
    .map((block) =>
      ((block.children ?? []) as Array<{ text?: string }>)
        .map((child) => child.text ?? '')
        .join('')
        .trim(),
    )
    .filter(Boolean)
}

/** Whole paragraphs from the start, enough to establish the subject without printing the piece. */
function opening(paragraphs: string[]) {
  const picked: string[] = []
  let length = 0
  for (const paragraph of paragraphs) {
    if (length >= OPENING_CHARS || picked.length === 3) break
    picked.push(paragraph)
    length += paragraph.length
  }
  return picked
}

/** Thumbnails for video posts, drawn from the post's own thumbnail or cover image. */
async function thumbnailsFor(items: WritingItem[]) {
  const thumbs = new Map<string, ReactNode>()
  const withVideo = items.filter((item) => item.hasVideo)
  if (!withVideo.length) return thumbs

  if (usingFixtures) {
    // Fixture images are fictional references, so development shows the placeholder.
    const { DevMediaPlaceholder } = await import('@/components/dev/dev-media-placeholder')
    for (const item of withVideo) thumbs.set(item.id, <DevMediaPlaceholder label="Fixture" />)
    return thumbs
  }

  const { urlForImage } = await import('@/sanity/lib/image')
  for (const item of withVideo) {
    const url = item.thumbnail ? urlForImage(item.thumbnail)?.width(800).url() : null
    if (url) thumbs.set(item.id, <Image src={url} alt="" fill sizes="(min-width: 1024px) 28rem, 100vw" className="object-cover" />)
  }
  return thumbs
}

export default async function WritingPage() {
  const items = await getWritingItems()
  const thumbs = await thumbnailsFor(items)
  const [lead, ...earlier] = items
  const total = items.length
  // Entries are numbered in the order they were written, so the newest carries the highest number.
  const numberOf = (index: number) => total - index

  // Opening text exists only for a piece that lives here; one published elsewhere has no body to quote.
  const post = lead?.source === 'native' && lead.slug ? await getNativePost(lead.slug) : null
  const paragraphs = paragraphsOf(post?.body)
  const leadOpening = opening(paragraphs).filter((paragraph) => paragraph !== lead?.excerpt)
  const words = paragraphs.join(' ').split(/\s+/).filter(Boolean).length
  const minutes = words ? Math.max(1, Math.round(words / WORDS_PER_MINUTE)) : null

  const years = items.map((item) => new Date(item.publishedAt).getUTCFullYear())
  const since = years.length ? Math.min(...years) : null

  return (
    <main id="main" className={pixelFont.variable}>
      {/* Page heading: small on purpose, so the writing is what the screen is for. */}
      <Section spacing="none" as="header" className="pt-8 pb-9 lg:pt-8 lg:pb-10">
        <Container width="wide">
          <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[11rem_1fr_auto] xl:gap-x-14">
            <p className="max-lg:hidden">
              <ReturnLink href="/" label="Home" />
            </p>
            <div>
              <p className="lg:hidden">
                <ReturnLink href="/" label="Home" />
              </p>
              <h1 className="mt-4 text-h1 font-medium text-ink lg:mt-0">Writing</h1>
              <p className="mt-3 max-w-[52ch] text-lead text-ink-muted">
                Thinking out loud, mostly about systems. Essays written here, and pieces published
                elsewhere, which stay where they first appeared.
              </p>
            </div>
            {total ? (
              <dl className={`${pixel} flex flex-wrap gap-x-8 gap-y-2 text-ink-muted lg:block lg:space-y-2 lg:text-right`}>
                <div className="whitespace-nowrap">
                  <dt className="inline text-ink-subtle">Entries </dt>
                  <dd className="inline text-ink">{String(total).padStart(2, '0')}</dd>
                </div>
                {since ? (
                  <div className="whitespace-nowrap">
                    <dt className="inline text-ink-subtle">Since </dt>
                    <dd className="inline text-ink">{since}</dd>
                  </div>
                ) : null}
                {lead ? (
                  <div className="whitespace-nowrap">
                    <dt className="inline text-ink-subtle">Latest </dt>
                    <dd className="inline text-ink">{isoDate(lead.publishedAt)}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
          </div>
        </Container>
      </Section>

      {lead ? (
        <Section tone="surface" spacing="none" className="pt-0 pb-16 lg:pb-24">
          <Container width="wide">
            <div className="pt-0">
              <RuleLabel>01 / Latest entry</RuleLabel>
            </div>
            <div className="pt-8 lg:pt-10">
              <JournalLead item={lead} number={numberOf(0)} opening={leadOpening} minutes={minutes} thumb={thumbs.get(lead.id)} />
            </div>
          </Container>
        </Section>
      ) : (
        <Section spacing="spacious" className="border-t border-line-strong">
          <Container width="wide">
            <p className={`${pixel} text-ink-muted`}>Nothing has been published yet.</p>
          </Container>
        </Section>
      )}

      {earlier.length ? (
        <Section spacing="none" className="pt-0 pb-16 lg:pb-24">
          <Container width="wide">
            <div className="pt-0">
              <RuleLabel>02 / Earlier entries</RuleLabel>
            </div>
            <ul className="pt-8 lg:pt-10">
              {earlier.map((item, i) => (
                <JournalRow key={item.id} item={item} number={numberOf(i + 1)} thumb={thumbs.get(item.id)} />
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {total ? (
        <Section tone="surface" spacing="none" className="border-t border-line-strong py-8">
          <Container width="wide">
            <p className={`${pixel} text-ink-subtle`}>
              End of index · {total === 1 ? '1 entry' : `${total} entries`}
            </p>
          </Container>
        </Section>
      ) : null}
    </main>
  )
}
