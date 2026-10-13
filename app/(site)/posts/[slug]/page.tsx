import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { CoverImage, Plate } from '@/components/site/project-media'
import { RichText } from '@/components/site/rich-text'
import { formatWritingDate } from '@/components/site/writing-list'
import { getNativePost, usingFixtures } from '@/lib/dev-content'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params) {
  const { slug } = await params
  const post = await getNativePost(slug)
  return { title: post ? post.title : 'Writing' }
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

  return (
    <main id="main">
      <Section spacing="default" as="header">
        <Container width="wide">
          <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
            <div className="col-span-4 lg:col-span-8 lg:col-start-3">
              <p className="label">
                <Link href="/writing" className="transition-colors duration-150 hover:text-ink">
                  Writing
                </Link>
                <span className="text-ink-subtle"> · {formatWritingDate(post.publishedAt)}</span>
              </p>
              <h1 className="mt-5 max-w-[22ch] text-h1 font-medium text-ink">{post.title}</h1>
              <p className="mt-6 max-w-reading text-lead text-ink-muted">{post.excerpt}</p>
            </div>
          </div>
        </Container>
      </Section>

      {coverUrl ? (
        <Container width="wide" className="max-lg:px-0">
          <Plate bleedOnMobile>
            <CoverImage url={coverUrl} title={post.title} sizes="100vw" ratio="aspect-[16/9]" priority />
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
