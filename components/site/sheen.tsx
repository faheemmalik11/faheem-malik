'use client'

import { useEffect, useRef } from 'react'

/**
 * A soft accent glow that follows the pointer across its parent, which must be positioned.
 * Only two CSS variables change per frame. Touch and reduced-motion visitors never see it.
 */
export function Sheen() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const layer = ref.current
    const host = layer?.parentElement
    if (!layer || !host || !window.matchMedia('(pointer: fine)').matches) return

    let frame = 0
    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = host.getBoundingClientRect()
        layer.style.setProperty('--sx', `${event.clientX - box.left}px`)
        layer.style.setProperty('--sy', `${event.clientY - box.top}px`)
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

  return <span ref={ref} aria-hidden className="sheen" />
}
