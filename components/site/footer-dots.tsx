'use client'

import { useEffect, useRef } from 'react'

const SPACING = 14
const DOT = 1
/** How far the pointer's fade reaches, before speed widens it. */
const REACH = 90
/** Dots fade quickly and return slowly: the difference is what reads as a wake. */
const FADE = 0.25
const RECOVER = 0.03
/** Levels of dot opacity, so each frame is a handful of fills instead of thousands. */
const LEVELS = 8

const hex = (value: string) => {
  const v = value.trim().replace('#', '')
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16))
}

/**
 * The footer's halftone, drawn on a canvas so each dot can change on its own. Dots near the
 * pointer fade almost to nothing and come back slowly once it has passed, so it leaves a soft
 * wake rather than carrying a shape. A slow band of accent light always drifts through the
 * field. It only runs while the footer is on screen, and a visitor who asks for less motion
 * gets the still dots.
 */
export function FooterDots() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx) return

    // Read from the tokens, and again whenever the theme changes.
    let ink = [0, 0, 0]
    let accent = [0, 0, 0]
    const readColors = () => {
      const styles = getComputedStyle(document.documentElement)
      ink = hex(styles.getPropertyValue('--color-ink-subtle'))
      accent = hex(styles.getPropertyValue('--color-accent'))
    }
    readColors()
    const themeWatch = new MutationObserver(() => {
      readColors()
      start()
    })
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(pointer: fine)').matches

    let width = 0
    let height = 0
    let dots: Array<{ x: number; y: number; fade: number }> = []

    const layout = () => {
      const dpr = window.devicePixelRatio || 1
      width = host.clientWidth
      height = host.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots = []
      for (let y = SPACING / 2; y < height; y += SPACING) {
        for (let x = SPACING / 2; x < width; x += SPACING) dots.push({ x, y, fade: 0 })
      }
    }

    const pointer = { x: -999, y: -999, active: false, speed: 0 }
    let last = { x: -999, y: -999 }
    let visible = false
    let frame = 0

    const draw = (time: number) => {
      frame = 0
      ctx.clearRect(0, 0, width, height)

      // A quicker pointer reaches further.
      pointer.speed *= 0.9
      const reach = REACH + Math.min(pointer.speed, 40) * 1.5
      const band = (time / 18) % (width + 600)

      const levels = Array.from({ length: LEVELS }, () => new Path2D())
      const lit: Array<[number, number, number]> = []
      let moving = pointer.active

      for (const dot of dots) {
        let target = 0
        if (pointer.active) {
          const d = Math.hypot(dot.x - pointer.x, dot.y - pointer.y)
          if (d < reach) {
            const t = d / reach
            target = 1 - t * t * (3 - 2 * t)
          }
        }
        dot.fade += (target - dot.fade) * (target > dot.fade ? FADE : RECOVER)
        if (dot.fade > 0.01) moving = true

        const strength = 1 - dot.fade * 0.95
        const level = Math.min(LEVELS - 1, Math.floor(strength * LEVELS))
        levels[level].moveTo(dot.x + DOT, dot.y)
        levels[level].arc(dot.x, dot.y, DOT, 0, Math.PI * 2)

        if (!still) {
          const w = (1 - Math.abs(dot.x + dot.y * 0.35 - band + 300) / 220) * strength
          if (w > 0.05) lit.push([dot.x, dot.y, w])
        }
      }
      levels.forEach((path, i) => {
        ctx.fillStyle = `rgba(${ink[0]}, ${ink[1]}, ${ink[2]}, ${0.24 * ((i + 0.5) / LEVELS)})`
        ctx.fill(path)
      })

      for (const [x, y, w] of lit) {
        ctx.fillStyle = `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${0.5 * w})`
        ctx.beginPath()
        ctx.arc(x, y, DOT + 0.3, 0, Math.PI * 2)
        ctx.fill()
      }

      if (visible && !still) frame = requestAnimationFrame(draw)
      else if (moving) frame = requestAnimationFrame(draw)
    }

    const start = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    layout()
    const resize = new ResizeObserver(() => {
      layout()
      start()
    })
    resize.observe(host)

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    seen.observe(host)

    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      pointer.x = event.clientX - box.left
      pointer.y = event.clientY - box.top
      pointer.speed = Math.max(pointer.speed, Math.hypot(pointer.x - last.x, pointer.y - last.y))
      last = { x: pointer.x, y: pointer.y }
      pointer.active = true
      start()
    }
    const leave = () => {
      pointer.active = false
      start()
    }
    if (finePointer && !still) {
      host.addEventListener('pointermove', move)
      host.addEventListener('pointerleave', leave)
    }

    start()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      themeWatch.disconnect()
      seen.disconnect()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
}
