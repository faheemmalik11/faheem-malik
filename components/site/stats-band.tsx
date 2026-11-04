'use client'

import { useEffect, useRef, useState } from 'react'

import { Container } from '@/components/primitives/container'

type Stat = { value: number; one: string; many: string }

const DURATION = 900

/** Counts up once, the first time it scrolls into view. Server-rendered at its final value. */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(value)

  useEffect(() => {
    const node = ref.current
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Already on screen at load: nothing to reveal, so no count.
    if (node.getBoundingClientRect().top < window.innerHeight * 0.9) return

    let frame = 0
    const reset = requestAnimationFrame(() => setShown(0))
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min((now - start) / DURATION, 1)
          setShown(Math.round(value * (1 - Math.pow(1 - t, 3))))
          if (t < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.8 },
    )
    observer.observe(node)
    return () => {
      cancelAnimationFrame(reset)
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [value])

  return (
    <span ref={ref} aria-label={String(value)}>
      <span aria-hidden>{shown}</span>
    </span>
  )
}

/** The figures that carry weight, set apart from the hero so each one can be read as a number. */
export function StatsBand({ stats }: { stats: Stat[] }) {
  if (!stats.length) return null
  return (
    <div className="border-b border-line">
      <Container width="wide">
        <dl
          className="grid divide-x divide-line py-10 lg:py-14"
          style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
        >
        {stats.map((stat) => (
          <div key={stat.one} className="settle min-w-0 px-3 first:pl-0 sm:px-8 sm:first:pl-0">
            <dd className="font-serif text-stat leading-none font-light text-accent italic tabular-nums">
              <CountUp value={stat.value} />
            </dd>
            <dt className="label mt-3 max-sm:tracking-label">{stat.value === 1 ? stat.one : stat.many}</dt>
          </div>
        ))}
        </dl>
      </Container>
    </div>
  )
}
