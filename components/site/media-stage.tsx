'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/** The width a live visual is laid out at before it is scaled to fit its column. */
const DESIGN_WIDTH = 1180
/** Below this a window shrunk to fit would be unreadable, so it is shown at full size. */
const MIN_SCALED_WIDTH = 600

/**
 * Fits a live visual to its column. The visual keeps its own desktop layout and is scaled
 * uniformly (never stretched) to the column's width, so the box it occupies is exactly the
 * window itself, with no frame or padding of its own. On narrow screens it flows at full size.
 */
export function MediaStage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState<{ scale: number; height: number } | null>(null)

  useEffect(() => {
    const box = outer.current
    const content = inner.current
    if (!box || !content) return
    const measure = () => {
      if (box.clientWidth < MIN_SCALED_WIDTH) return setFit(null)
      const scale = Math.min(1, box.clientWidth / DESIGN_WIDTH)
      setFit({ scale, height: content.offsetHeight * scale })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    observer.observe(content)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={outer} className="relative overflow-x-clip" style={fit ? { height: fit.height } : undefined}>
      <div
        ref={inner}
        className={fit ? 'absolute top-0 left-0 origin-top-left' : undefined}
        style={fit ? { width: DESIGN_WIDTH, transform: `scale(${fit.scale})` } : undefined}
      >
        {children}
      </div>
    </div>
  )
}
