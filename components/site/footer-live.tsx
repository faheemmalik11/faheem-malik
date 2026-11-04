'use client'

import { useEffect, useState } from 'react'

// The clock reads in the timezone of the place on the site, so a visitor can tell at a
// glance whether a message will be answered today.
const TIMEZONE = 'Asia/Karachi'
const DESK_HOURS = { from: 9, to: 18 }

const clockFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
  weekday: 'short',
})

function readClock(now: Date) {
  const parts = Object.fromEntries(clockFormat.formatToParts(now).map((part) => [part.type, part.value]))
  const hour = Number(parts.hour)
  const weekend = parts.weekday === 'Sat' || parts.weekday === 'Sun'
  return {
    hh: parts.hour,
    mm: parts.minute,
    ss: parts.second,
    atDesk: !weekend && hour >= DESK_HOURS.from && hour < DESK_HOURS.to,
  }
}

/** Local time where the site's owner is, ticking, with whether that is working time. */
export function LocalClock() {
  const [clock, setClock] = useState<ReturnType<typeof readClock> | null>(null)

  useEffect(() => {
    const tick = () => setClock(readClock(new Date()))
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <>
      <span className="font-mono text-h3 tabular-nums tracking-tight text-ink">
        {clock?.hh ?? '--'}
        <span className="clock-colon">:</span>
        {clock?.mm ?? '--'}
        <span className="text-ink-subtle">:{clock?.ss ?? '--'}</span>
      </span>
      <span className="label flex items-center gap-2">
        <span
          aria-hidden
          className={`size-1.5 rounded-full ${clock?.atDesk ? 'bg-positive' : 'bg-line-strong'}`}
        />
        {clock ? (clock.atDesk ? 'At my desk' : `Away until ${String(DESK_HOURS.from).padStart(2, '0')}:00`) : 'PKT'}
      </span>
    </>
  )
}

const PHRASES = ['care', 'TypeScript', 'strong chai', 'too many tabs', 'stubborn tests', 'a little obsession']

/** The sign-off, changing its ingredient now and then. Static under reduced motion. */
export function MadeWith() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => setIndex((current) => (current + 1) % PHRASES.length), 2600)
    return () => clearInterval(timer)
  }, [])

  return (
    <span className="meta">
      Made in Lahore with{' '}
      <span key={index} className="swap inline-block text-ink">
        {PHRASES[index]}
      </span>
    </span>
  )
}

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
      }}
      className="btn btn-quiet"
    >
      Back to top
      <span aria-hidden>↑</span>
    </button>
  )
}
