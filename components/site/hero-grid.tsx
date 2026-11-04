'use client'

import { useEffect, useRef } from 'react'

/**
 * The hero's blueprint grid. A faint grid is always there; with a fine pointer, the
 * lines near the cursor pick up the accent, as if the drawing were being read under a
 * lamp. Only a CSS variable changes per frame, so nothing re-renders or reflows. Touch
 * and reduced-motion visitors get the still grid.
 */
export function HeroGrid({ className = '' }: { className?: string }) {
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
    <div ref={ref} aria-hidden className={`pointer-events-none absolute ${className}`.trim()}>
      <div className="dot-field" />
      <div className="hero-grid absolute inset-0" />
      <div className="hero-grid-lit absolute inset-0" />
    </div>
  )
}
