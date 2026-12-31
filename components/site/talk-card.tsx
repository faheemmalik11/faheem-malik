import { MarkdownText } from '@/components/site/markdown-text'
import { resolveVideoSource } from '@/components/site/project-video'
import { TalkSummary } from '@/components/site/talk-summary'
import { PlayTalkButton, TalkVideo } from '@/components/site/talk-video'
import { formatWritingDateLong } from '@/components/site/writing-list'
import { isoDuration, readableDuration } from '@/lib/talks'
import type { Talk } from '@/sanity/lib/types'

function Length({ duration }: { duration: string }) {
  return <time dateTime={isoDuration(duration)}>{readableDuration(duration)}</time>
}

function TalkDate({ talk }: { talk: Talk }) {
  const date = talk.video.deliveredAt ?? talk.publishedAt
  return <time dateTime={date.slice(0, 10)}>{formatWritingDateLong(date)}</time>
}

/** The newest talk, given the width of the page: its words beside a larger player. */
export function FeaturedTalk({ talk, thumbUrl }: { talk: Talk; thumbUrl?: string }) {
  const source = resolveVideoSource(talk.video)
  if (!source) return null
  const summary = talk.excerpt ? <MarkdownText text={talk.excerpt} /> : undefined
  const duration = talk.video.duration

  return (
    // Columns share the row's height: the heading starts at the thumbnail's top edge and the
    // button finishes on its bottom edge. When the text is the taller side, the video stays at the top.
    <article className="grid gap-x-10 gap-y-6 pb-12 lg:pb-16 xl:grid-cols-[5fr_7fr]">
      <div className="self-start xl:order-last">
        <TalkVideo
          source={source}
          title={talk.title}
          thumbUrl={thumbUrl}
          sizes="(min-width: 1024px) 50rem, 100vw"
          summary={summary}
        />
      </div>
      <div className="flex flex-col justify-between gap-5">
        <div>
          {/* Trimmed to the capitals so the first line meets the thumbnail's edge, not its leading. */}
          <h2 className="max-w-[22ch] text-h2 font-medium text-ink [text-box:trim-start_cap_alphabetic]">
            {talk.title}
          </h2>
          {summary ? <div className="mt-4 max-w-[60ch] text-lead text-ink-muted">{summary}</div> : null}
        </div>
        <p className="meta flex flex-wrap items-center gap-x-3">
          {duration ? (
            <>
              <Length duration={duration} />
              <span aria-hidden>·</span>
            </>
          ) : null}
          <TalkDate talk={talk} />
        </p>
        <div className="pt-2">
          <PlayTalkButton source={source} title={talk.title} summary={summary} />
        </div>
      </div>
    </article>
  )
}

/**
 * One talk. Its four parts sit on the grid's shared rows (subgrid), so the details,
 * titles and descriptions line up across a row without fixed heights.
 */
export function TalkCard({
  talk,
  thumbUrl,
  heading: Heading = 'h2',
}: {
  talk: Talk
  thumbUrl?: string
  heading?: 'h2' | 'h3'
}) {
  const source = resolveVideoSource(talk.video)
  if (!source) return null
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
        {duration ? <Length duration={duration} /> : <span />}
        <TalkDate talk={talk} />
      </p>
      <Heading className="mt-1.5 max-w-[32ch] text-h3 font-medium text-ink">{talk.title}</Heading>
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
