'use client'

import Image from 'next/image'
import { useState } from 'react'

import { VideoFrame, type VideoSource } from '@/components/site/project-video'

export function PlayInPlace({
  source,
  title,
  thumbUrl,
}: {
  source: VideoSource
  title: string
  thumbUrl?: string
}) {
  const [playing, setPlaying] = useState(false)

  if (playing) return <VideoFrame source={source} label={title} posterUrl={thumbUrl} autoplay />

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Play video: ${title}`}
      className="group/play relative block aspect-video w-full overflow-hidden border border-line-strong bg-surface"
    >
      {thumbUrl ? (
        <Image
          src={thumbUrl}
          alt=""
          fill
          sizes="(min-width: 1024px) 28rem, 100vw"
          className="object-cover"
        />
      ) : null}
      <span
        aria-hidden
        className="absolute bottom-0 left-0 grid size-11 place-items-center bg-ink text-paper transition-colors duration-200 group-hover/play:bg-accent-strong"
      >
        <svg width="12" height="14" viewBox="0 0 8 9">
          <path d="M0 0l8 4.5L0 9z" fill="currentColor" />
        </svg>
      </span>
    </button>
  )
}
