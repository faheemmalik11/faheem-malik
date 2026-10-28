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
  const words = paragraphs.join(' ').split(/\s+/).filter(Boolean).length
  const minutes = words ? Math.max(1, Math.round(words / WORDS_PER_MINUTE)) : null

  return (
    <main id="main" className={pixelFont.variable}>
      {/* Same title block as the Work page. */}
      <Section spacing="none" as="header" className="pt-8 pb-8 lg:pt-8 lg:pb-9">
        <Container width="wide">
          <ReturnLink href="/" label="Home" />
          <div className="mt-7 lg:max-w-[calc(10/12*100%)]">
            <h1 className="max-w-[20ch] text-display font-medium text-ink">
              Thinking out loud,{' '}
              <span className="font-serif font-light italic">mostly about systems.</span>
            </h1>
            <p className="mt-4 max-w-reading text-lead text-ink-muted">
              Essays written here, and pieces published elsewhere, which stay where they first appeared.
            </p>
          </div>
        </Container>
      </Section>

      {lead ? (
        <Section tone="surface" spacing="none" className="pt-0 pb-16 lg:pb-24">
          <Container width="wide">
            <div className="pt-0">
              <RuleLabel>Latest entry</RuleLabel>
            </div>
            <div className="pt-8 lg:pt-10">
              <JournalLead item={lead} number={numberOf(0)} minutes={minutes} thumb={thumbs.get(lead.id)} />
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
              <RuleLabel>Earlier entries</RuleLabel>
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
