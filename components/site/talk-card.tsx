import { MarkdownText } from '@/components/site/markdown-text'
import { resolveVideoSource } from '@/components/site/project-video'
import { TalkSummary } from '@/components/site/talk-summary'
import { TalkVideo } from '@/components/site/talk-video'
import { formatWritingDateLong } from '@/components/site/writing-list'
import { isoDuration, readableDuration } from '@/lib/talks'
import type { Talk } from '@/sanity/lib/types'

/**
 * One talk. Its four parts sit on the grid's shared rows (subgrid), so the details,
 * titles and descriptions line up across a row without fixed heights.
 */
export function TalkCard({ talk, thumbUrl }: { talk: Talk; thumbUrl?: string }) {
  const source = resolveVideoSource(talk.video)
  if (!source) return null
  const date = talk.video.deliveredAt ?? talk.publishedAt
  const duration = talk.video.duration

  return (
    <li className="row-span-4 grid grid-rows-subgrid pb-12 lg:pb-14">
      <div className="relative z-10">
        <TalkVideo
          source={source}
          title={talk.title}
          thumbUrl={thumbUrl}
          summary={talk.excerpt ? <MarkdownText text={talk.excerpt} /> : undefined}
        />
      </div>
      <p className="meta mt-5 flex items-center justify-between gap-4">
        {duration ? <time dateTime={isoDuration(duration)}>{readableDuration(duration)}</time> : <span />}
        <time dateTime={date.slice(0, 10)}>{formatWritingDateLong(date)}</time>
      </p>
      <h2 className="mt-1.5 max-w-[32ch] text-h3 font-medium text-ink">{talk.title}</h2>
      <div className="mt-2 max-w-[60ch]">
        {talk.excerpt ? (
          <TalkSummary>
            <MarkdownText text={talk.excerpt} />
          </TalkSummary>
        ) : null}
      </div>
    </li>
  )
}
