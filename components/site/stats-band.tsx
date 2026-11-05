'use client'

import { useEffect, useRef, useState } from 'react'

import { Container } from '@/components/primitives/container'

type Stat = { value: string; label: string }

const DURATION = 900

/** Splits "10K+" into the number that counts and the text that stays. */
function parseFigure(figure: string) {
  const match = figure.match(/^(\d+)(.*)$/)
  return match ? { count: Number(match[1]), rest: match[2] } : null
}

/** Counts up once, the first time it scrolls into view. Server-rendered at its final value. */
function CountUp({ figure }: { figure: string }) {
  const parsed = parseFigure(figure)
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(parsed?.count ?? 0)
  const target = parsed?.count

  useEffect(() => {
    const node = ref.current
    if (!node || target === undefined || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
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
          setShown(Math.round(target * (1 - Math.pow(1 - t, 3))))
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
  }, [target])

  if (!parsed) return <span>{figure}</span>
  return (
    <span ref={ref} aria-label={figure}>
      <span aria-hidden>
        {shown}
        {parsed.rest}
      </span>
    </span>
  )
}

/** The figures that carry weight, set apart from the hero so each one can be read as a number. */
export function StatsBand({ stats }: { stats: Stat[] }) {
  if (!stats.length) return null
  return (
    <div className="relative border-b border-line">
      <Container width="wide">
        <dl
          className="grid grid-cols-2 gap-y-8 py-8 sm:grid-cols-[repeat(var(--count),minmax(0,1fr))] sm:py-10 lg:py-14"
          style={{ '--count': stats.length } as React.CSSProperties}
        >
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className="settle min-w-0 border-l border-line pl-5 max-sm:odd:border-l-0 max-sm:odd:pl-0 sm:px-8 sm:first:border-l-0 sm:first:pl-0"
              style={{ '--i': i } as React.CSSProperties}
            >
              <dd className="font-sans text-stat leading-none font-bold tracking-tight text-accent tabular-nums">
                <CountUp figure={stat.value} />
              </dd>
              <dt className="label mt-3">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </Container>
    </div>
  )
}
