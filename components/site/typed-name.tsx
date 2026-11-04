'use client'

import { useEffect, useState } from 'react'

type Phase = 'typing' | 'holding' | 'selected' | 'erasing' | 'empty'

const TYPE_MS = 95
const ERASE_MS = 55
const HOLD_MS = 2600
const SELECT_MS = 750
const EMPTY_MS = 650

/**
 * The name as if typed in a terminal: it is keyed in letter by letter, held, selected with the
 * mouse, then backspaced away, and the cycle starts again. The full name is always in the
 * markup (and reserves the width), so there is no layout shift, and reduced-motion visitors
 * and anyone without JavaScript simply see it set.
 */
export function TypedName({ name }: { name: string }) {
  const [count, setCount] = useState(name.length)
  const [phase, setPhase] = useState<Phase>('holding')
  const [animate, setAnimate] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Start from empty only after hydration, so the server markup stays the finished name.
    const start = window.setTimeout(() => {
      setAnimate(true)
      setCount(0)
      setPhase('typing')
    }, 0)
    return () => window.clearTimeout(start)
  }, [])

  useEffect(() => {
    if (!animate) return
    let wait: number
    let next: () => void
    if (phase === 'typing') {
      wait = TYPE_MS + Math.random() * 45
      next = () => (count >= name.length ? setPhase('holding') : setCount(count + 1))
      if (count >= name.length) {
        wait = 0
      }
    } else if (phase === 'holding') {
      wait = HOLD_MS
      next = () => setPhase('selected')
    } else if (phase === 'selected') {
      wait = SELECT_MS
      next = () => setPhase('erasing')
    } else if (phase === 'erasing') {
      wait = ERASE_MS
      next = () => (count <= 1 ? (setCount(0), setPhase('empty')) : setCount(count - 1))
    } else {
      wait = EMPTY_MS
      next = () => setPhase('typing')
    }
    const id = window.setTimeout(next, wait)
    return () => window.clearTimeout(id)
  }, [animate, phase, count, name.length])

  const shown = name.slice(0, count)
  const selected = phase === 'selected'

  return (
    <span className="relative inline-grid font-mono tracking-tight" aria-label={name}>
      {/* Holds the full width so the nav never shifts while letters come and go. */}
      <span aria-hidden className="invisible col-start-1 row-start-1 whitespace-pre">
        {name}
      </span>
      <span aria-hidden className="col-start-1 row-start-1 whitespace-pre">
        <span className={selected ? 'bg-accent text-paper' : undefined}>{shown}</span>
        {animate ? <span className="type-caret" /> : null}
      </span>
    </span>
  )
}
