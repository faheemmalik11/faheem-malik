'use client'

import { useLayoutEffect, useRef, useState } from 'react'

import { Showcase } from './showcase'
import type { ShowcaseConfig } from './types'

// The window is laid out at the width it was designed for and scaled to fit, so a card shows
// the real composition rather than a squeezed, reflowed one.
const DESIGN_WIDTH = 1280

/** A still of the showcase for project cards: the same window, scaled, and not interactive. */
export function ShowcasePreview({ config, ratio = 'aspect-[16/10]' }: { config: ShowcaseConfig; ratio?: string }) {
  const frame = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState<number | null>(null)

  useLayoutEffect(() => {
    const element = frame.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / DESIGN_WIDTH))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={frame} className={`relative overflow-hidden bg-paper ${ratio}`}>
      <div
        className="absolute left-0 top-0 origin-top-left p-8 transition-opacity duration-300"
        style={{ width: DESIGN_WIDTH, transform: `scale(${scale ?? 0})`, opacity: scale ? 1 : 0 }}
      >
        <Showcase config={config} preview />
      </div>
    </div>
  )
}
