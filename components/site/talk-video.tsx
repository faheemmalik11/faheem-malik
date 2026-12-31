'use client'

import type { ReactNode } from 'react'

import { playInCinema } from '@/components/site/cinema-player'
import { PlayInPlace } from '@/components/site/play-in-place'
import type { VideoSource } from '@/components/site/project-video'

type TalkVideoProps = {
  source: VideoSource
  title: string
  summary?: ReactNode
}

/** The blog's thumbnail and hover preview, opening the cinema player instead of playing in place. */
export function TalkVideo({ thumbUrl, sizes, ...video }: TalkVideoProps & { thumbUrl?: string; sizes?: string }) {
  return (
    <PlayInPlace
      source={video.source}
      title={video.title}
      thumbUrl={thumbUrl}
      sizes={sizes}
      className="rounded-lg"
      onPlay={(trigger) => playInCinema(video, trigger)}
    />
  )
}

/** The featured talk's text action, opening the same cinema player as its thumbnail. */
export function PlayTalkButton(video: TalkVideoProps) {
  return (
    <button type="button" className="btn" onClick={(event) => playInCinema(video, event.currentTarget)}>
      <span aria-hidden className="btn-arrow inline-flex">
        <svg width="10" height="12" viewBox="0 0 8 9">
          <path d="M0.5 0.85v7.3L7 4.5z" fill="none" stroke="currentColor" strokeLinejoin="round" />
        </svg>
      </span>
      Play video
    </button>
  )
}
