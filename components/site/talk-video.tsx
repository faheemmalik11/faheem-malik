'use client'

import type { ReactNode } from 'react'

import { playInCinema } from '@/components/site/cinema-player'
import { PlayInPlace } from '@/components/site/play-in-place'
import type { VideoSource } from '@/components/site/project-video'

/** The blog's thumbnail and hover preview, opening the cinema player instead of playing in place. */
export function TalkVideo({
  source,
  title,
  thumbUrl,
  summary,
}: {
  source: VideoSource
  title: string
  thumbUrl?: string
  summary?: ReactNode
}) {
  return (
    <PlayInPlace
      source={source}
      title={title}
      thumbUrl={thumbUrl}
      onPlay={(trigger) => playInCinema({ source, title, summary }, trigger)}
    />
  )
}
