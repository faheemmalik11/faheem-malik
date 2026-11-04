import Image from 'next/image'
import Link from 'next/link'

import { Arrow } from '@/components/primitives/arrow'
import { MarkdownText } from '@/components/site/markdown-text'
import { PlayInPlace } from '@/components/site/play-in-place'
import { resolveVideoSource } from '@/components/site/project-video'
import { formatWritingDate, writingHref } from '@/components/site/writing-list'
import type { WritingItem } from '@/lib/writing'

const sourceNames: Record<string, string> = { native: 'the blog', medium: 'Medium', linkedin: 'LinkedIn' }
const sourceLabels: Record<string, string> = { native: 'Blog post', medium: 'Medium', linkedin: 'LinkedIn' }

export function BlogEntry({
  item,
  thumbUrl,
  heading: Heading = 'h3',
}: {
  item: WritingItem
  thumbUrl?: string
  heading?: 'h2' | 'h3'
}) {
  const href = writingHref(item)
  const external = Boolean(href && !href.startsWith('/'))
  const videoSource = resolveVideoSource(item.video)
  const showThumb = Boolean(videoSource || thumbUrl)
  const action = item.hasVideo
    ? 'Read the full post'
    : external
      ? `Read on ${sourceNames[item.source] ?? 'the original site'}`
      : 'Read the blog post'

  return (
    <li className="settle group relative isolate border-t border-line-strong py-6 first:border-t-0 outline-offset-4 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-accent lg:py-8">
      <div className="grid gap-x-10 gap-y-5 lg:grid-cols-12 lg:items-start">
        {showThumb ? (
          <div className={`lg:col-span-4 ${videoSource ? 'relative z-10' : ''}`}>
            {videoSource ? (
              <PlayInPlace source={videoSource} title={item.title} thumbUrl={thumbUrl} />
            ) : thumbUrl ? (
              <div className="relative aspect-video overflow-hidden border border-line-strong bg-surface">
                <Image src={thumbUrl} alt="" fill sizes="(min-width: 1024px) 28rem, 100vw" className="object-cover" />
              </div>
            ) : null}
          </div>
        ) : null}

        <div className={showThumb ? 'lg:col-span-8' : 'lg:col-span-12'}>
          <p className="meta flex items-center gap-4">
            <span>{formatWritingDate(item.publishedAt)}</span>
            {item.hasVideo ? null : (
              <span className="label text-accent">{sourceLabels[item.source] ?? item.source}</span>
            )}
          </p>
          <Heading className="mt-3 max-w-[30ch] text-h3 font-medium text-ink lg:text-title">
            {href ? (
              <Link
                href={href}
                className="underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-colors duration-200 after:absolute after:inset-0 group-hover:decoration-accent focus-visible:outline-none"
                {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
              >
                {item.title}
                {external ? <span className="sr-only"> (opens on {sourceNames[item.source]})</span> : null}
              </Link>
            ) : (
              item.title
            )}
          </Heading>
          {item.excerpt ? (
            <p className="mt-3 line-clamp-2 max-w-[56ch] text-body text-ink-muted">
              <MarkdownText text={item.excerpt} />
            </p>
          ) : null}
          {href ? (
            <p className="label mt-5 inline-flex items-center gap-3 text-ink">
              <span className="underline decoration-line-strong decoration-1 underline-offset-[0.3em] transition-colors duration-200 group-hover:decoration-accent">
                {action}
              </span>
              <Arrow direction={external ? 'up-right' : 'right'} className="group-arrow text-accent" />
            </p>
          ) : null}
        </div>
      </div>
    </li>
  )
}
