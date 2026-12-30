'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { useHtmlMedia, useYouTubeMedia, youtubeId, type MediaControls, type MediaState } from '@/components/site/media-player'
import { PlayerControls } from '@/components/site/player-controls'
import type { VideoSource } from '@/components/site/project-video'
import { TalkSummary } from '@/components/site/talk-summary'

type CinemaVideo = { source: VideoSource; title: string; summary?: ReactNode }
type CinemaState = { video: CinemaVideo | null; open: boolean }

// One player for the whole page. Cards ask for a video; the single mounted player shows it.
let state: CinemaState = { video: null, open: false }
let trigger: HTMLElement | null = null
const listeners = new Set<() => void>()

function setState(next: CinemaState) {
  state = next
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const noop = () => () => {}

/** Opens the theatre. Focus returns to `from` when it closes. */
export function playInCinema(video: CinemaVideo, from: HTMLElement | null) {
  trigger = from
  setState({ video, open: true })
}

/** Fullscreen for the stage (video and controls together), or null where the browser has none. */
function useFullscreen(stage: React.RefObject<HTMLDivElement | null>) {
  const supported = useSyncExternalStore(noop, () => document.fullscreenEnabled, () => false)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const sync = () => setActive(document.fullscreenElement === stage.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [stage])

  const toggle = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void stage.current?.requestFullscreen()
  }, [stage])

  return [supported ? active : null, toggle] as const
}

/** Keyboard shortcuts while the theatre is open, as on most video sites. Range inputs keep their arrows. */
function useShortcuts(state: MediaState, controls: MediaControls, toggleFullscreen: () => void) {
  const latest = useRef({ state, controls, toggleFullscreen })
  useEffect(() => {
    latest.current = { state, controls, toggleFullscreen }
  })

  return useCallback((event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement
    if (target.matches('input, [role=menuitemradio]') || event.metaKey || event.ctrlKey || event.altKey) return
    const { state: s, controls: c, toggleFullscreen: fullscreen } = latest.current
    const actions: Record<string, () => void> = {
      k: () => (s.playing ? c.pause() : c.play()),
      ' ': () => (s.playing ? c.pause() : c.play()),
      j: () => c.seek(Math.max(0, s.current - 10)),
      ArrowLeft: () => c.seek(Math.max(0, s.current - 5)),
      l: () => c.seek(Math.min(s.duration, s.current + 10)),
      ArrowRight: () => c.seek(Math.min(s.duration, s.current + 5)),
      m: () => c.setMuted(!s.muted),
      f: fullscreen,
      c: () => (s.captions === null ? undefined : c.setCaptions(!s.captions)),
    }
    // Space on a focused button presses it; only take it when nothing else would.
    if (event.key === ' ' && target.closest('button')) return
    const action = actions[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }, [])
}

function Stage({ children, controls }: { children: ReactNode; controls: (stage: React.RefObject<HTMLDivElement | null>) => ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)
  return (
    <div ref={stage} className="theatre-stage">
      <div className="theatre-video">
        <div className="theatre-screen">{children}</div>
      </div>
      {controls(stage)}
    </div>
  )
}

function YouTubeTheatre({ id, title, onKeys }: { id: string; title: string; onKeys: (handler: (event: React.KeyboardEvent) => void) => void }) {
  const mount = useRef<HTMLDivElement>(null)
  const [media, controls] = useYouTubeMedia(mount, id, title)
  return (
    <Stage controls={(stage) => <BoundControls stage={stage} state={media} controls={controls} onKeys={onKeys} />}>
      <div ref={mount} className="absolute inset-0" />
    </Stage>
  )
}

function FileTheatre({ src, title, onKeys }: { src: string; title: string; onKeys: (handler: (event: React.KeyboardEvent) => void) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [media, controls] = useHtmlMedia(video)
  return (
    <Stage controls={(stage) => <BoundControls stage={stage} state={media} controls={controls} onKeys={onKeys} />}>
      <video
        ref={video}
        src={src}
        autoPlay
        playsInline
        controlsList="nodownload noremoteplayback"
        aria-label={title}
        onClick={(event) => (event.currentTarget.paused ? void event.currentTarget.play() : event.currentTarget.pause())}
      />
    </Stage>
  )
}

function BoundControls({
  stage,
  state: media,
  controls,
  onKeys,
}: {
  stage: React.RefObject<HTMLDivElement | null>
  state: MediaState
  controls: MediaControls
  onKeys: (handler: (event: React.KeyboardEvent) => void) => void
}) {
  const [fullscreen, toggleFullscreen] = useFullscreen(stage)
  const keys = useShortcuts(media, controls, toggleFullscreen)
  useEffect(() => onKeys(keys), [onKeys, keys])
  return <PlayerControls state={media} controls={controls} fullscreen={fullscreen} onFullscreen={toggleFullscreen} />
}

/**
 * The theatre: a frameless, always-dark layer over the whole viewport, opened as a modal
 * dialog portalled to <body>. The top layer pins it in view wherever the page is
 * scrolled, and the page keeps its scroll position underneath.
 *
 * YouTube plays through its IFrame Player API with its own controls off, and our controls
 * sit below the video, never over it: YouTube's embed rules forbid covering the player.
 * The player is created when the theatre opens and destroyed when it closes, which stops
 * playback at once. Vimeo and other embeds keep their own player and controls.
 */
export function CinemaPlayer() {
  const { video, open } = useSyncExternalStore(subscribe, () => state, () => state)
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  const dialog = useRef<HTMLDialogElement>(null)
  const keyHandler = useRef<((event: React.KeyboardEvent) => void) | null>(null)
  const setKeys = useCallback((handler: (event: React.KeyboardEvent) => void) => {
    keyHandler.current = handler
  }, [])

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) {
      element.showModal()
      element.scrollTop = 0
    }
    if (!open && element.open) element.close()
  }, [open])

  if (!mounted) return null

  const close = () => dialog.current?.close()
  const source = video?.source
  const ytId = source?.kind === 'embed' ? youtubeId(source.src) : null

  return createPortal(
    <dialog
      ref={dialog}
      aria-label={video?.title ?? 'Video'}
      className="theatre"
      onKeyDown={(event) => keyHandler.current?.(event)}
      onClose={() => {
        keyHandler.current = null
        setState({ ...state, open: false })
        trigger?.focus({ preventScroll: true })
      }}
    >
      {video && source ? (
        <>
          <div className="theatre-top">
            <button type="button" onClick={close} className="theatre-close">
              <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
              <span className="sr-only">Close video</span>
            </button>
          </div>

          {open ? (
            ytId ? (
              <YouTubeTheatre key={ytId} id={ytId} title={video.title} onKeys={setKeys} />
            ) : source.kind === 'file' ? (
              <FileTheatre key={source.src} src={source.src} title={video.title} onKeys={setKeys} />
            ) : (
              <div className="theatre-stage">
                <div className="theatre-video">
                  <div className="theatre-screen">
                    <iframe
                      src={`${source.src}?autoplay=1`}
                      title={video.title}
                      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                      allowFullScreen
                    />
                  </div>
                </div>
              </div>
            )
          ) : (
            // Keeps the layout during the fade-out once the player itself is gone.
            <div className="theatre-stage">
              <div className="theatre-video" />
              <div className="theatre-controls" />
            </div>
          )}

          <div className="theatre-info">
            <h2 className="theatre-title">{video.title}</h2>
            {video.summary ? (
              <div className="mt-3">
                <TalkSummary key={video.title} labelled>
                  {video.summary}
                </TalkSummary>
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </dialog>,
    document.body,
  )
}
