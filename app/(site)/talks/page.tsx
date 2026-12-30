import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { CinemaPlayer } from '@/components/site/cinema-player'
import { ReturnLink } from '@/components/site/return-link'
import { TalkCard } from '@/components/site/talk-card'
import { buildMetadata } from '@/lib/seo'
import { getIdentity, getTalkItems } from '@/lib/dev-content'

export async function generateMetadata() {
  const identity = await getIdentity()
  // Kept out of search and the sitemap until it is approved for indexing.
  return buildMetadata(
    {
      path: '/talks',
      title: 'Talks',
      description: 'Short talks about problems I have worked through in production software.',
      noIndex: true,
    },
    identity,
  )
}

async function thumbnailUrls(talks: Awaited<ReturnType<typeof getTalkItems>>) {
  const { urlForImage } = await import('@/sanity/lib/image')
  return Object.fromEntries(
    talks.map((talk) => [talk._id, talk.thumbnail ? urlForImage(talk.thumbnail)?.width(960).url() : undefined]),
  )
}

export default async function TalksPage() {
  const talks = await getTalkItems()
  const thumbs = await thumbnailUrls(talks)

  return (
    <main id="main">
      <Section spacing="none" as="header" className="pt-8 pb-6 lg:pb-8">
        <Container width="wide">
          <ReturnLink href="/" label="Home" />
          <div className="mt-7 lg:max-w-[calc(10/12*100%)]">
            <h1 className="enter max-w-[20ch] text-display font-medium text-ink">
              Talks <span className="font-serif font-light italic">on how I build software.</span>
            </h1>
            <p className="enter mt-4 max-w-reading text-lead text-ink-muted" style={{ '--i': 1 } as React.CSSProperties}>
              Short videos about problems I have worked through in production software.
            </p>
          </div>
        </Container>
      </Section>

      <Section tone="surface" spacing="none" className="pt-8 pb-4 lg:pt-10 lg:pb-10">
        <Container width="wide">
          {talks.length ? (
            <ul className="grid gap-x-8 md:grid-cols-2 lg:grid-cols-3">
              {talks.map((talk) => (
                <TalkCard key={talk._id} talk={talk} thumbUrl={thumbs[talk._id]} />
              ))}
            </ul>
          ) : (
            <p className="py-12 text-lead text-ink-muted">There are no talks yet. Please check again soon.</p>
          )}
        </Container>
      </Section>

      <CinemaPlayer />
    </main>
  )
}
