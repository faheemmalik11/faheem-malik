'use client'

import { useEffect, useRef } from 'react'

/**
 * The footer's halftone: a field of dots over the whole background. A slow band of accent
 * light always drifts through it, and with a fine pointer the dots near the cursor swell and
 * take the accent, the way the hero's grid is lit. Only CSS variables change per frame.
 */
export function FooterDots() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = ref.current
    const host = layer?.parentElement
    if (!layer || !host || !window.matchMedia('(pointer: fine)').matches) return

    let frame = 0
    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = layer.getBoundingClientRect()
        layer.style.setProperty('--mx', `${event.clientX - box.left}px`)
        layer.style.setProperty('--my', `${event.clientY - box.top}px`)
        layer.dataset.active = ''
      })
    }
    const leave = () => {
      cancelAnimationFrame(frame)
      delete layer.dataset.active
    }

    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0">
      <div className="footer-dots absolute inset-0" />
      <div className="footer-dots-shimmer absolute inset-0" />
      <div className="footer-dots-lit absolute inset-0" />
    </div>
  )
}
