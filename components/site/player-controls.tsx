'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import type { MediaControls, MediaState } from '@/components/site/media-player'

// Line icons from Lucide (ISC), drawn at 24 units.
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

const speaker = (
  <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
)

const speeds = [0.75, 1, 1.25, 1.5, 2]

export function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

/**
 * The theatre's control bar: a full-width scrubber, then play, back 10 seconds, volume and
 * time on the left, and captions, speed and fullscreen on the right. Every control is a
 * native button or range input, so keyboard and screen-reader use come built in.
 */
export function PlayerControls({
  state,
  controls,
  fullscreen,
  onFullscreen,
}: {
  state: MediaState
  controls: MediaControls
  fullscreen: boolean | null
  onFullscreen: () => void
}) {
  const [menu, setMenu] = useState(false)
  const settings = useRef<HTMLDivElement>(null)
  const progress = state.duration ? (state.current / state.duration) * 100 : 0
  const volume = state.muted ? 0 : state.volume

  useEffect(() => {
    if (!menu) return
    const close = (event: PointerEvent) => {
      if (!settings.current?.contains(event.target as Node)) setMenu(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [menu])

  return (
    <div className="theatre-controls">
      <input
        type="range"
        min={0}
        max={state.duration || 0}
        step={0.1}
        value={state.current}
        onChange={(event) => controls.seek(Number(event.target.value))}
        aria-label="Seek"
        aria-valuetext={`${formatTime(state.current)} of ${formatTime(state.duration)}`}
        className="theatre-range theatre-seek"
        style={{ '--fill': `${progress}%` } as React.CSSProperties}
      />

      <div className="theatre-buttons">
        <div className="flex items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={state.playing ? controls.pause : controls.play}
            aria-label={state.playing ? 'Pause' : 'Play'}
            className="theatre-button"
          >
            {state.playing ? (
              <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <rect x="5.5" y="4" width="4.5" height="16" rx="1" />
                <rect x="14" y="4" width="4.5" height="16" rx="1" />
              </svg>
            ) : (
              <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 4.6v14.8a1 1 0 0 0 1.5.86l12.2-7.4a1 1 0 0 0 0-1.72L8.5 3.74A1 1 0 0 0 7 4.6z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={() => controls.seek(Math.max(0, state.current - 10))}
            aria-label="Back 10 seconds"
            className="theatre-button"
          >
            <Icon>
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <text x="12" y="15.6" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="currentColor" stroke="none">
                10
              </text>
            </Icon>
          </button>

          <div className="theatre-volume">
            <button
              type="button"
              onClick={() => controls.setMuted(!state.muted)}
              aria-label={state.muted ? 'Unmute' : 'Mute'}
              className="theatre-button"
            >
              <Icon>
                {speaker}
                {state.muted || volume === 0 ? (
                  <>
                    <path d="M22 9l-6 6" />
                    <path d="M16 9l6 6" />
                  </>
                ) : (
                  <>
                    <path d="M16 9a5 5 0 0 1 0 6" />
                    <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
                  </>
                )}
              </Icon>
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(event) => controls.setVolume(Number(event.target.value))}
              aria-label="Volume"
              className="theatre-range theatre-volume-range"
              style={{ '--fill': `${volume * 100}%` } as React.CSSProperties}
            />
          </div>

          <p className="theatre-time">
            <span className="sr-only">Played </span>
            {formatTime(state.current)} <span className="text-white/60">/ {formatTime(state.duration)}</span>
          </p>
        </div>

        <div className="flex items-center gap-1 sm:gap-3">
          {state.captions === null ? null : (
            <button
              type="button"
              onClick={() => controls.setCaptions(!state.captions)}
              aria-pressed={state.captions}
              aria-label="Captions"
              className="theatre-button"
            >
              <svg aria-hidden width="26" height="22" viewBox="0 0 26 22" fill="none">
                <rect x="2" y="3.5" width="22" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
                <text x="13" y="14.6" textAnchor="middle" fontSize="8" fontWeight="700" fill="currentColor">
                  CC
                </text>
              </svg>
            </button>
          )}

          <div ref={settings} className="relative">
            <button
              type="button"
              onClick={() => setMenu((open) => !open)}
              aria-expanded={menu}
              aria-haspopup="menu"
              aria-label={`Playback speed, ${state.rate}×`}
              className="theatre-button"
            >
              <Icon>
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                <circle cx="12" cy="12" r="3" />
              </Icon>
            </button>
            {menu ? (
              <div role="menu" aria-label="Playback speed" className="theatre-menu">
                <p className="theatre-menu-label">Speed</p>
                {speeds.map((speed) => (
                  <button
                    key={speed}
                    type="button"
                    role="menuitemradio"
                    aria-checked={state.rate === speed}
                    onClick={() => {
                      controls.setRate(speed)
                      setMenu(false)
                    }}
                    className="theatre-menu-item"
                  >
                    {speed === 1 ? 'Normal' : `${speed}×`}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {fullscreen === null ? null : (
            <button
              type="button"
              onClick={onFullscreen}
              aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
              className="theatre-button"
            >
              <Icon>
                {fullscreen ? (
                  <>
                    <path d="M8 3v3a2 2 0 0 1-2 2H3" />
                    <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
                    <path d="M3 16h3a2 2 0 0 1 2 2v3" />
                    <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
                  </>
                ) : (
                  <>
                    <path d="M8 3H5a2 2 0 0 0-2 2v3" />
                    <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
                    <path d="M3 16v3a2 2 0 0 0 2 2h3" />
                    <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
                  </>
                )}
              </Icon>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
