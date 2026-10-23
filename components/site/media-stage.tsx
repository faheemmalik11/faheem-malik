'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/** The width a live visual is laid out at before it is scaled to fit its frame. */
const DESIGN_WIDTH = 1180
/** Below this the frame is too narrow to shrink a window into without losing its text. */
const MIN_SCALED_WIDTH = 600
const PAD = 16

/**
 * A fixed landscape frame for a live visual. The visual keeps its own desktop layout and is
 * scaled uniformly to the frame's width (never stretched), so every project's frame has the
 * same proportions however tall its window naturally is. On narrow screens, where shrinking
 * would make the window unreadable, it is shown at full size instead.
 */
export function MediaStage({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState<{ scale: number; top: number } | null>(null)

  useEffect(() => {
    const outer = frame.current
    const content = inner.current
    if (!outer || !content) return
    const measure = () => {
      const available = outer.clientWidth - PAD * 2
      if (available < MIN_SCALED_WIDTH) return setFit({ scale: 0, top: 0 })
      const scale = Math.min(1, available / DESIGN_WIDTH)
      const height = content.offsetHeight * scale
      setFit({ scale, top: Math.max(PAD, (outer.clientHeight - height) / 2) })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(outer)
    observer.observe(content)
    return () => observer.disconnect()
  }, [])

  // Without a measurement yet (server render, narrow screens) the visual flows normally.
  const scaled = fit !== null && fit.scale > 0

  return (
    <div
      ref={frame}
      className={`relative overflow-hidden rounded-md border border-line bg-surface-strong/70 ${
        scaled ? 'aspect-[4/3]' : 'p-0'
      }`}
    >
      <div
        ref={inner}
        className={scaled ? 'absolute left-1/2 origin-top' : ''}
        style={
          scaled
            ? {
                width: DESIGN_WIDTH,
                top: fit.top,
                transform: `translateX(-50%) scale(${fit.scale})`,
              }
            : undefined
        }
      >
        {children}
      </div>
    </div>
  )
}
