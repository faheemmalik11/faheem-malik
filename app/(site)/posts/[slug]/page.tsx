import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ReturnLink } from '@/components/site/return-link'
import { CoverImage, Plate } from '@/components/site/project-media'
import { RichText } from '@/components/site/rich-text'
import { ProjectVideo, resolveVideoSource } from '@/components/site/project-video'
import { formatWritingDate } from '@/components/site/writing-list'
import { StructuredData, compact } from '@/components/site/structured-data'
import { buildMetadata, shareImageUrl } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site-config'
import { getIdentity, getNativePost, usingFixtures } from '@/lib/dev-content'
import { MarkdownText } from '@/components/site/markdown-text'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params) {
  const { slug } = await params
  const [post, identity] = await Promise.all([getNativePost(slug), getIdentity()])
  if (!post) return buildMetadata({ path: `/posts/${slug}`, title: 'Writing', noIndex: true }, identity)

  return buildMetadata(
    {
      path: `/posts/${post.slug ?? slug}`,
      title: post.seo?.metaTitle ?? post.title,
      description: post.seo?.metaDescription ?? post.excerpt,
      image: await shareImageUrl(post.seo?.ogImage ?? post.coverImage ?? post.video?.thumbnail),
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

  // A video-first post leads with its player; the cover image stands in only without one.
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
      <Section spacing={video ? 'compact' : 'default'} as="header">
        <Container width="wide">
          <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
            <div className="col-span-4 lg:col-span-8 lg:col-start-3">
              <ReturnLink href="/writing" label="All writing" />
              <p className="label mt-6">{formatWritingDate(post.publishedAt)}</p>
              <h1 className="mt-4 max-w-[22ch] text-h1 font-medium text-ink">{post.title}</h1>
              <p className="mt-6 max-w-reading text-lead text-ink-muted"><MarkdownText text={post.excerpt} /></p>
            </div>
          </div>
        </Container>
      </Section>

      {video ? (
        <Container width="wide">
          <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
            <div className="col-span-4 lg:col-span-10 lg:col-start-2">
              <ProjectVideo source={video} caption={post.video?.caption} projectTitle={post.title} posterUrl={posterUrl} />
            </div>
          </div>
        </Container>
      ) : coverUrl ? (
        <Container width="wide" className="max-lg:px-0">
          <Plate bleedOnMobile>
            <CoverImage url={coverUrl} alt={post.title} sizes="100vw" ratio="aspect-[16/9]" priority />
          </Plate>
        </Container>
      ) : null}

      <Section spacing="default">
        <Container width="wide">
          <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
            <article className="col-span-4 lg:col-span-7 lg:col-start-3">
              <RichText value={post.body} />
              {transcript?.length ? (
                <details className="group mt-12 border-y border-line">
                  <summary className="label flex cursor-pointer list-none items-center justify-between py-4 text-ink transition-colors duration-200 hover:text-accent focus-visible:outline-offset-4 [&::-webkit-details-marker]:hidden">
                    Transcript
                    <span aria-hidden className="text-lg leading-none">
                      <span className="group-open:hidden">+</span>
                      <span className="hidden group-open:inline">&minus;</span>
                    </span>
                  </summary>
                  <div className="space-y-4 pt-2 pb-8 text-body text-ink-muted">
                    {transcript.map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                </details>
              ) : null}
              {post.tags?.length ? (
                <ul className="mt-12 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-5">
                  {post.tags.map((tag) => (
                    <li key={tag} className="meta">
                      {tag}
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          </div>
        </Container>
      </Section>

      <Section tone="surface" spacing="compact">
        <Container width="wide">
          <p>
            <Link
              href="/writing"
              className="meta underline decoration-line decoration-1 underline-offset-[0.25em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
            >
              All writing
            </Link>
          </p>
        </Container>
      </Section>
    </main>
  )
}
