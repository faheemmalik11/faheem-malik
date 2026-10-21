import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ReturnLink } from '@/components/site/return-link'
import { CoverImage, Plate } from '@/components/site/project-media'
import { RichText } from '@/components/site/rich-text'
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
      image: await shareImageUrl(post.seo?.ogImage ?? post.coverImage),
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
      <Section spacing="default" as="header">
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

      {coverUrl ? (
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
