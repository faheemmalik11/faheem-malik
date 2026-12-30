'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'

/** What the controls need to know, whichever player is underneath. */
export type MediaState = {
  ready: boolean
  playing: boolean
  current: number
  duration: number
  muted: boolean
  volume: number
  rate: number
  /** null when the video has no captions to turn on. */
  captions: boolean | null
}

export type MediaControls = {
  play: () => void
  pause: () => void
  seek: (seconds: number) => void
  setMuted: (muted: boolean) => void
  setVolume: (volume: number) => void
  setRate: (rate: number) => void
  setCaptions: (on: boolean) => void
}

const initialState: MediaState = {
  ready: false,
  playing: false,
  current: 0,
  duration: 0,
  muted: false,
  volume: 1,
  rate: 1,
  captions: null,
}

// The subset of the YouTube IFrame Player API used here.
type CaptionTrack = { languageCode?: string }
type YouTubePlayer = {
  playVideo: () => void
  pauseVideo: () => void
  seekTo: (seconds: number, allowSeekAhead: boolean) => void
  getCurrentTime: () => number
  getDuration: () => number
  getPlayerState: () => number
  mute: () => void
  unMute: () => void
  isMuted: () => boolean
  setVolume: (volume: number) => void
  getVolume: () => number
  setPlaybackRate: (rate: number) => void
  getPlaybackRate: () => number
  loadModule: (name: string) => void
  unloadModule: (name: string) => void
  setOption: (module: string, option: string, value: unknown) => void
  getOption: (module: string, option: string) => unknown
  getIframe: () => HTMLIFrameElement
  destroy: () => void
}
type YouTubeEvent = { target: YouTubePlayer }
type YouTubeNamespace = {
  Player: new (element: HTMLElement, options: Record<string, unknown>) => YouTubePlayer
}

declare global {
  interface Window {
    YT?: YouTubeNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

const PLAYING = 1

let youtubeApi: Promise<YouTubeNamespace> | null = null

/** Loads YouTube's player script once, the first time a video is played. */
function loadYouTubeApi() {
  youtubeApi ??= new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT)
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previous?.()
      if (window.YT) resolve(window.YT)
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    document.head.append(script)
  })
  return youtubeApi
}

/** The video's ID from a youtube-nocookie embed URL, as resolveVideoSource produces. */
export function youtubeId(src: string) {
  const url = new URL(src)
  return url.hostname.includes('youtube') ? (url.pathname.split('/').pop() ?? null) : null
}

/**
 * Mounts a YouTube player into `mount` with YouTube's own controls off, and exposes it
 * through MediaState/MediaControls. The player is destroyed on unmount, which stops it.
 */
export function useYouTubeMedia(
  mount: RefObject<HTMLDivElement | null>,
  videoId: string,
  title: string,
): [MediaState, MediaControls] {
  const [state, setState] = useState(initialState)
  const player = useRef<YouTubePlayer | null>(null)

  useEffect(() => {
    const host = mount.current
    if (!host) return
    let cancelled = false
    let timer = 0
    // YouTube returns the player object at once but only attaches its methods when it is
    // ready, so nothing calls into it before onReady.
    let instance: YouTubePlayer | null = null
    // YouTube replaces this element with its iframe, so React never owns it.
    const target = document.createElement('div')
    host.append(target)

    const captionsOn = (p: YouTubePlayer) => {
      const track = p.getOption('captions', 'track') as CaptionTrack | undefined
      return Boolean(track?.languageCode)
    }
    // The captions module only loads when the video has captions, and may load on its own.
    const captionsAvailable = (p: YouTubePlayer) => {
      const tracks = p.getOption('captions', 'tracklist')
      return Array.isArray(tracks) && tracks.length > 0
    }
    const sync = (p: YouTubePlayer) =>
      setState((previous) => ({
        ready: true,
        playing: p.getPlayerState() === PLAYING,
        current: p.getCurrentTime(),
        duration: p.getDuration(),
        muted: p.isMuted(),
        volume: p.getVolume() / 100,
        rate: p.getPlaybackRate(),
        captions: previous.captions !== null || captionsAvailable(p) ? captionsOn(p) : null,
      }))

    loadYouTubeApi().then((YT) => {
      if (cancelled) return
      instance = new YT.Player(target, {
        host: 'https://www.youtube-nocookie.com',
        videoId,
        width: '100%',
        height: '100%',
        playerVars: { autoplay: 1, controls: 0, playsinline: 1, rel: 0, iv_load_policy: 3, origin: window.location.origin },
        events: {
          onReady: ({ target: p }: YouTubeEvent) => {
            if (cancelled) return
            player.current = p
            p.getIframe().title = title
            p.playVideo()
            sync(p)
          },
          onStateChange: ({ target: p }: YouTubeEvent) => {
            if (player.current) sync(p)
          },
          onApiChange: ({ target: p }: YouTubeEvent) => {
            if (player.current) sync(p)
          },
        },
      })
      timer = window.setInterval(() => {
        if (player.current?.getPlayerState() === PLAYING) sync(player.current)
      }, 250)
    })

    return () => {
      cancelled = true
      window.clearInterval(timer)
      player.current = null
      instance?.destroy()
      target.remove()
    }
  }, [mount, videoId, title])

  const p = () => player.current
  const controls: MediaControls = {
    play: () => p()?.playVideo(),
    pause: () => p()?.pauseVideo(),
    seek: (seconds) => {
      p()?.seekTo(seconds, true)
      setState((s) => ({ ...s, current: seconds }))
    },
    setMuted: (muted) => {
      if (muted) p()?.mute()
      else p()?.unMute()
      setState((s) => ({ ...s, muted }))
    },
    setVolume: (volume) => {
      p()?.setVolume(Math.round(volume * 100))
      if (volume > 0) p()?.unMute()
      setState((s) => ({ ...s, volume, muted: volume === 0 ? s.muted : false }))
    },
    setRate: (rate) => {
      p()?.setPlaybackRate(rate)
      setState((s) => ({ ...s, rate }))
    },
    setCaptions: (on) => {
      const current = p()
      if (!current) return
      if (on) {
        current.loadModule('captions')
        const tracks = current.getOption('captions', 'tracklist') as CaptionTrack[] | undefined
        const language = tracks?.find((track) => track.languageCode?.startsWith('en'))?.languageCode ?? tracks?.[0]?.languageCode
        if (language) current.setOption('captions', 'track', { languageCode: language })
      } else {
        current.unloadModule('captions')
      }
      setState((s) => ({ ...s, captions: on }))
    },
  }

  return [state, controls]
}

/** The same controls over a native <video>. */
export function useHtmlMedia(video: RefObject<HTMLVideoElement | null>): [MediaState, MediaControls] {
  const [state, setState] = useState(initialState)

  useEffect(() => {
    const element = video.current
    if (!element) return
    const captionTrack = () =>
      [...element.textTracks].find((track) => track.kind === 'captions' || track.kind === 'subtitles')
    const sync = () => {
      const track = captionTrack()
      setState({
        ready: element.readyState > 0,
        playing: !element.paused && !element.ended,
        current: element.currentTime,
        duration: Number.isFinite(element.duration) ? element.duration : 0,
        muted: element.muted,
        volume: element.volume,
        rate: element.playbackRate,
        captions: track ? track.mode === 'showing' : null,
      })
    }
    const events = ['loadedmetadata', 'play', 'pause', 'ended', 'timeupdate', 'volumechange', 'ratechange']
    for (const name of events) element.addEventListener(name, sync)
    sync()
    return () => {
      for (const name of events) element.removeEventListener(name, sync)
    }
  }, [video])

  const v = () => video.current
  const controls: MediaControls = {
    play: () => void v()?.play(),
    pause: () => v()?.pause(),
    seek: (seconds) => {
      const element = v()
      if (element) element.currentTime = seconds
    },
    setMuted: (muted) => {
      const element = v()
      if (element) element.muted = muted
    },
    setVolume: (volume) => {
      const element = v()
      if (!element) return
      element.volume = volume
      element.muted = volume === 0
    },
    setRate: (rate) => {
      const element = v()
      if (element) element.playbackRate = rate
    },
    setCaptions: (on) => {
      const track = [...(v()?.textTracks ?? [])].find((t) => t.kind === 'captions' || t.kind === 'subtitles')
      if (track) track.mode = on ? 'showing' : 'hidden'
      setState((s) => ({ ...s, captions: track ? on : null }))
    },
  }

  return [state, controls]
}
