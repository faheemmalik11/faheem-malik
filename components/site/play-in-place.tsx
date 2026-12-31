'use client'

import { useEffect, useRef, useState } from 'react'

import { CoverImage } from '@/components/site/cover-image'
import { VideoFrame, type VideoSource } from '@/components/site/project-video'

/** A pause before the preview starts, so passing the pointer across a list does not load every video. */
const HOVER_INTENT = 250

/** The embed's player in its silent, chrome-free preview form. */
function previewUrl(src: string) {
  const url = new URL(src)
  const params: Record<string, string> = { autoplay: '1', mute: '1', muted: '1', controls: '0', playsinline: '1' }
  if (url.hostname.includes('youtube')) {
    // YouTube only loops a single video when it is also its own playlist.
    Object.assign(params, {
      loop: '1',
      playlist: url.pathname.split('/').pop() ?? '',
      modestbranding: '1',
      rel: '0',
      iv_load_policy: '3',
      disablekb: '1',
    })
  }
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)
  return url.toString()
}

/**
 * A video's thumbnail. Hovering it (with a fine pointer) plays a silent preview in place and
 * leaving puts the thumbnail back; choosing it opens the full player with sound and controls.
 * Touch and keyboard visitors get the chosen-to-play behaviour only.
 *
 * `onPlay` hands the chosen-to-play step to the caller instead, such as the Talks page's
 * cinema player. It receives the button so focus can return there.
 */
export function PlayInPlace({
  source,
  title,
  thumbUrl,
  sizes = '(min-width: 1024px) 28rem, 100vw',
  className = '',
  onPlay,
}: {
  source: VideoSource
  title: string
  thumbUrl?: string
  sizes?: string
  className?: string
  onPlay?: (trigger: HTMLButtonElement) => void
}) {
  const [playing, setPlaying] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [ready, setReady] = useState(false)
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  if (playing) return <VideoFrame source={source} label={title} posterUrl={thumbUrl} autoplay />

  const startPreview = (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    timer.current = window.setTimeout(() => setPreviewing(true), HOVER_INTENT)
  }
  const stopPreview = () => {
    window.clearTimeout(timer.current)
    setPreviewing(false)
    setReady(false)
  }

  return (
    <button
      type="button"
      onClick={(event) => {
        if (!onPlay) return setPlaying(true)
        stopPreview()
        onPlay(event.currentTarget)
      }}
      onPointerEnter={startPreview}
      onPointerLeave={stopPreview}
      aria-label={`Play video: ${title}`}
      className={`group/play player relative isolate block aspect-video w-full overflow-hidden border border-line-strong bg-surface ${className}`.trim()}
    >
      {thumbUrl ? (
        <CoverImage url={thumbUrl} alt={title} sizes={sizes} ratio="aspect-video" />
      ) : null}

      {previewing ? (
        // Fades in once the player has loaded, so the thumbnail never blinks to a black frame.
        <span
          aria-hidden
          className={`pointer-events-none absolute inset-0 bg-ink transition-opacity duration-300 ${ready ? 'opacity-100' : 'opacity-0'}`}
        >
          {source.kind === 'embed' ? (
            <iframe
              src={previewUrl(source.src)}
              title=""
              tabIndex={-1}
              allow="autoplay; encrypted-media"
              onLoad={() => setReady(true)}
              className="absolute inset-0 size-full"
            />
          ) : (
            <video
              src={source.src}
              muted
              loop
              autoPlay
              playsInline
              onCanPlay={() => setReady(true)}
              className="absolute inset-0 size-full object-cover"
            />
          )}
        </span>
      ) : null}

      <span aria-hidden className={`glass-play transition-opacity ${previewing && ready ? 'opacity-0' : ''}`}>
        <svg width="12" height="14" viewBox="0 0 8 9">
          <path d="M0 0l8 4.5L0 9z" fill="currentColor" />
        </svg>
      </span>
    </button>
  )
}
