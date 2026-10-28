import { notFound } from 'next/navigation'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ChapterHead } from '@/components/site/chapter-head'
import { ReturnLink } from '@/components/site/return-link'
import { CoverImage, Plate } from '@/components/site/project-media'
import { RichText } from '@/components/site/rich-text'
import { VideoFrame, resolveVideoSource } from '@/components/site/project-video'
import { BlogEntry } from '@/components/site/blog-entry'
import { formatWritingDateLong } from '@/components/site/writing-list'
import { getWritingThumbs } from '@/lib/writing-thumbs'
import { StructuredData, compact } from '@/components/site/structured-data'
import { buildMetadata, shareImageUrl } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site-config'
import { getIdentity, getNativePost, getWritingItems, usingFixtures } from '@/lib/dev-content'
import { MarkdownText } from '@/components/site/markdown-text'
import { bodyWords, readingMinutes } from '@/lib/reading'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params) {
  const { slug } = await params
  const [post, identity] = await Promise.all([getNativePost(slug), getIdentity()])
  if (!post) return buildMetadata({ path: `/posts/${slug}`, title: 'Blogs', noIndex: true }, identity)

  return buildMetadata(
    {
      path: `/posts/${post.slug ?? slug}`,
      title: post.seo?.metaTitle ?? post.title,
      description: post.seo?.metaDescription ?? post.excerpt,
      image: await shareImageUrl(post.seo?.ogImage ?? post.coverImage ?? post.video?.thumbnail),
      imageAlt: post.title,
      noIndex: post.seo?.noIndex,
      type: 'article',
      publishedTime: post.publishedAt,
    },
    identity,
  )
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params
  const post = await getNativePost(slug)
  if (!post) notFound()

  let coverUrl: string | null = null
  if (post.coverImage && !usingFixtures) {
    const { urlForImage } = await import('@/sanity/lib/image')
    coverUrl = urlForImage(post.coverImage)?.width(1800).url() ?? null
  }

  const video = resolveVideoSource(post.video)
  let posterUrl: string | null = null
  if (video?.kind === 'file' && post.video?.thumbnail && !usingFixtures) {
    const { urlForImage } = await import('@/sanity/lib/image')
    posterUrl = urlForImage(post.video.thumbnail)?.width(1800).url() ?? null
  }
  const transcript = post.transcript
    ?.split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)

  const bodyLength = bodyWords(post.body)
  const minutes = bodyLength >= 120 ? readingMinutes(bodyLength) : null

  const allItems = await getWritingItems()
  const moreItems = allItems.filter((item) => item.slug !== post.slug).slice(0, 3)
  const moreThumbs = await getWritingThumbs(moreItems)

  const identity = await getIdentity()
  const schema = compact({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    url: absoluteUrl(`/posts/${post.slug ?? ''}`),
    description: post.excerpt,
    datePublished: post.publishedAt,
    keywords: post.tags,
    author: identity?.name ? { '@type': 'Person', name: identity.name } : undefined,
  })

  return (
    <main id="main">
      <StructuredData data={schema} />
      <Section spacing="none" as="div" className="pt-8 pb-16 lg:pt-8 lg:pb-24">
        <Container width="text">
          <ReturnLink href="/writing" label="All blogs" />

          <article className="mt-8 lg:mt-10">
            <header>
              <p className="meta flex flex-wrap items-center gap-x-4">
                <time dateTime={post.publishedAt.slice(0, 10)}>{formatWritingDateLong(post.publishedAt)}</time>
                {minutes ? <span>{minutes} min read</span> : null}
              </p>
              <h1 className="mt-4 text-h1 font-medium text-ink">{post.title}</h1>
              <p className="mt-5 text-lead text-ink-muted">
                <MarkdownText text={post.excerpt} />
              </p>
            </header>

            {video ? (
              <figure className="mt-10">
                <VideoFrame source={video} label={post.video?.caption ?? `${post.title} video`} posterUrl={posterUrl} />
                {post.video?.caption ? <figcaption className="meta mt-3">{post.video.caption}</figcaption> : null}
              </figure>
            ) : coverUrl ? (
              <div className="mt-10">
                <Plate>
                  <CoverImage
                    url={coverUrl}
                    alt={post.title}
                    sizes="(min-width: 768px) 48rem, 100vw"
                    ratio="aspect-[16/9]"
                    priority
                  />
                </Plate>
              </div>
            ) : null}

            {post.body?.length ? (
              <div className="mt-10">
                <RichText value={post.body} className="max-w-none! text-ink!" />
              </div>
            ) : null}

            {transcript?.length ? (
              <details className="group/transcript mt-12 border-y border-line-strong">
                <summary className="flex items-center justify-between gap-4 py-4 text-body font-medium text-ink focus-visible:outline-offset-4 [&::-webkit-details-marker]:hidden">
                  Read the video transcript
                  <span
                    aria-hidden
                    className="relative grid size-8 shrink-0 place-items-center border border-line-strong bg-paper"
                  >
                    <span className="absolute h-px w-3 bg-current" />
                    <span className="absolute h-3 w-px bg-current transition-transform duration-300 ease-(--ease-out) group-open/transcript:scale-y-0" />
                  </span>
                </summary>
                <div className="space-y-4 pt-2 pb-8 text-body text-ink">
                  {transcript.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </details>
            ) : null}

            {post.tags?.length ? (
              <p className="mt-10 text-small text-ink-muted">
                <span className="font-medium text-ink">Topics: </span>
                {post.tags.join(', ')}
              </p>
            ) : null}
          </article>
        </Container>
      </Section>

      {moreItems.length ? (
        <Section tone="strong" spacing="compact" className="grain" aria-labelledby="more-blogs">
          <Container width="wide">
            <ChapterHead label="More blog posts" id="more-blogs" href="/writing" action="All blogs" />
            <ul className="mt-6 border-b border-line-strong lg:mt-8">
              {moreItems.map((item) => (
                <BlogEntry key={item.id} item={item} thumbUrl={moreThumbs[item.id]} />
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}
    </main>
  )
}
