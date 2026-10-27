import { notFound } from 'next/navigation'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ReturnLink } from '@/components/site/return-link'
import { CoverImage, Plate } from '@/components/site/project-media'
import { RichText } from '@/components/site/rich-text'
import { VideoFrame, resolveVideoSource } from '@/components/site/project-video'
import { pixelFont } from '@/components/site/pixel-font'
import { isoDate, pixel } from '@/components/site/writing-journal'
import { StructuredData, compact } from '@/components/site/structured-data'
import { buildMetadata, shareImageUrl } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site-config'
import { getIdentity, getNativePost, usingFixtures } from '@/lib/dev-content'
import { MarkdownText } from '@/components/site/markdown-text'
import { bodyWords, readingMinutes, wordsIn } from '@/lib/reading'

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

  const bodyLength = bodyWords(post.body)
  // A short note under a video is not "read"; only a piece with some length gets a reading time.
  const minutes = bodyLength >= 120 ? readingMinutes(bodyLength) : null
  const transcriptWords = transcript ? wordsIn(transcript.join(' ')) : 0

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

  const facts = (
    <>
      <div>
        <dt className="sr-only">Published</dt>
        <dd className="text-ink">
          <time dateTime={isoDate(post.publishedAt)}>{isoDate(post.publishedAt)}</time>
        </dd>
      </div>
      <div>
        <dt className="sr-only">Format</dt>
        <dd className={video ? 'text-accent' : undefined}>
          {video ? (
            <>
              <span aria-hidden className="mr-2">&#9654;</span>
              Video
            </>
          ) : (
            <>
              <span aria-hidden className="mr-2 inline-block size-[0.4em] bg-accent align-[0.1em]" />
              Essay
            </>
          )}
        </dd>
      </div>
      {minutes ? (
        <div>
          <dt className="sr-only">Reading time</dt>
          <dd>{minutes} min read</dd>
        </div>
      ) : null}
      {post.tags?.length ? (
        <div className="max-lg:hidden">
          <dt className="sr-only">Tags</dt>
          <dd className="space-y-1.5">
            {post.tags.map((tag) => (
              <span key={tag} className="block text-ink-subtle">
                #{tag}
              </span>
            ))}
          </dd>
        </div>
      ) : null}
    </>
  )

  return (
    <main id="main" className={pixelFont.variable}>
      <StructuredData data={schema} />
      <Section spacing="none" as="div" className="pt-8 pb-14 lg:pt-8 lg:pb-20">
        <Container width="wide">
          <ReturnLink href="/writing" label="All writing" />

          <article className="mt-8 grid gap-x-10 gap-y-6 lg:mt-10 lg:grid-cols-[11rem_minmax(0,1fr)] xl:gap-x-14">
            {/* The notebook margin: facts about the piece, held in view beside a long read. */}
            <aside className="relative lg:border-r lg:border-line-strong lg:pr-6">
              <dl className={`${pixel} flex flex-wrap gap-x-5 gap-y-2 text-ink-muted lg:sticky lg:top-24 lg:block lg:space-y-3`}>
                {facts}
              </dl>
              <span
                aria-hidden
                className="absolute top-0 bottom-0 left-full w-[5px] bg-[repeating-linear-gradient(to_bottom,var(--color-line-strong)_0_1px,transparent_1px_8px)] max-lg:hidden"
              />
            </aside>

            <div className="min-w-0">
              <header>
                <h1 className="max-w-[22ch] text-display font-medium text-ink">{post.title}</h1>
                <p className="mt-5 max-w-[46rem] text-lead text-ink-muted">
                  <MarkdownText text={post.excerpt} />
                </p>
              </header>

              {/* A video-first piece opens on its player; the cover image stands in only without one. */}
              {video ? (
                <figure className="mt-9 lg:mt-11">
                  <VideoFrame source={video} label={post.video?.caption ?? `${post.title} video`} posterUrl={posterUrl} />
                  {post.video?.caption ? (
                    <figcaption className="mt-3 flex items-baseline gap-4 border-t border-line pt-3">
                      <span className={`${pixel} shrink-0 text-accent`}>&#9654; Fig. 01</span>
                      <span className="meta">{post.video.caption}</span>
                    </figcaption>
                  ) : null}
                </figure>
              ) : coverUrl ? (
                <div className="mt-9 lg:mt-11">
                  <Plate>
                    <CoverImage url={coverUrl} alt={post.title} sizes="(min-width: 1024px) 70vw, 100vw" ratio="aspect-[16/9]" priority />
                  </Plate>
                </div>
              ) : null}

              {post.body?.length ? (
                <div className={video ? 'mt-12 lg:mt-14' : 'mt-10 lg:mt-12'}>
                  {video ? (
                    <p className={`${pixel} mb-8 flex items-center gap-4 text-ink-muted`}>
                      Commentary
                      <span aria-hidden className="h-px flex-1 bg-line-strong" />
                    </p>
                  ) : null}
                  <RichText value={post.body} className="max-w-[42rem]! text-ink!" />
                </div>
              ) : null}

              {transcript?.length ? (
                <details className="group/tr mt-14 border-y border-line-strong">
                  <summary className="group/s relative isolate flex cursor-pointer list-none items-center gap-4 py-5 focus-visible:outline-offset-4 [&::-webkit-details-marker]:hidden">
                    <span
                      aria-hidden
                      className="absolute inset-y-0 -inset-x-4 -z-10 origin-left scale-x-0 bg-surface transition-transform duration-500 ease-(--ease-out) group-hover/s:scale-x-100 group-focus-visible/s:scale-x-100"
                    />
                    <span className={`${pixel} text-ink-subtle transition-colors duration-200 group-hover/s:text-accent`}>Appendix</span>
                    <span className="label text-ink">Transcript</span>
                    <span className="meta ml-auto">{transcriptWords.toLocaleString('en-GB')} words</span>
                    <span
                      aria-hidden
                      className="relative grid size-8 shrink-0 place-items-center border border-line-strong bg-paper transition-colors duration-200 group-hover/s:border-accent group-hover/s:text-accent"
                    >
                      <span className="absolute h-px w-3 bg-current" />
                      <span className="absolute h-3 w-px bg-current transition-transform duration-300 ease-(--ease-out) group-open/tr:scale-y-0" />
                    </span>
                  </summary>
                  <div className="max-w-[42rem] space-y-4 border-l-2 border-line-strong pt-2 pb-9 pl-6 text-body text-ink-muted">
                    {transcript.map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                </details>
              ) : null}

              {/* Tags live in the margin on wide screens; on narrow ones they close the piece. */}
              {post.tags?.length ? (
                <ul className={`${pixel} mt-10 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-5 text-ink-subtle lg:hidden`}>
                  {post.tags.map((tag) => (
                    <li key={tag}>#{tag}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </article>
        </Container>
      </Section>

      <Section tone="surface" spacing="none" className="border-t border-line-strong py-7">
        <Container width="wide">
          <p className={`${pixel} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-ink-subtle`}>
            <span>End of entry</span>
            <ReturnLink href="/writing" label="All writing" />
          </p>
        </Container>
      </Section>
    </main>
  )
}
