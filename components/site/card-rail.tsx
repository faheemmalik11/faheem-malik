'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { Arrow } from '@/components/primitives/arrow'

type Position = { first: number; last: number; atStart: boolean; atEnd: boolean }

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * A row of cards that scrolls sideways when there are more than fit. The list is
 * server-rendered and works as a plain swipe or keyboard-scrollable region on its own;
 * this only adds previous/next buttons and a position readout, and only once the row
 * actually overflows, so two or three cards never show controls they do not need.
 */
export function CardRail({
  count,
  label,
  itemName,
  children,
}: {
  count: number
  label: string
  itemName: string
  children: ReactNode
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [overflows, setOverflows] = useState(false)
  const [position, setPosition] = useState<Position>({ first: 1, last: count, atStart: true, atEnd: false })

  const measure = useCallback(() => {
    const el = scroller.current
    const item = el?.querySelector('li')
    if (!el || !item) return
    const step = item.getBoundingClientRect().width
    const perView = Math.max(1, Math.round(el.clientWidth / step))
    const first = Math.min(count, Math.round(el.scrollLeft / step) + 1)
    setOverflows(el.scrollWidth > el.clientWidth + 1)
    setPosition({
      first,
      last: Math.min(count, first + perView - 1),
      atStart: el.scrollLeft <= 1,
      atEnd: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
    })
  }, [count])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    el.addEventListener('scroll', measure, { passive: true })
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', measure)
    }
  }, [measure])

  const page = (direction: 1 | -1) => {
    const el = scroller.current
    const item = el?.querySelector('li')
    if (el && item) el.scrollBy({ left: direction * item.getBoundingClientRect().width, behavior: 'smooth' })
  }

  return (
    <div>
      <div
        ref={scroller}
        role="region"
        aria-label={label}
        tabIndex={overflows ? 0 : -1}
        // `relative` so absolutely positioned children (sr-only text) in off-screen columns are
        // clipped by this scroller instead of widening the page.
        className="relative snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-offset-8 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      {overflows ? (
        <div className="mt-8 flex items-center justify-between gap-6 border-t border-line pt-4">
          <p className="label tabular-nums" aria-live="polite">
            {pad(position.first)}
            {position.last > position.first ? `–${pad(position.last)}` : ''}
            <span className="text-ink-muted"> / {pad(count)}</span>
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => page(-1)}
              disabled={position.atStart}
              aria-label={`Previous ${itemName}`}
            >
              <Arrow direction="left" />
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              data-cue
              onClick={() => page(1)}
              disabled={position.atEnd}
              aria-label={`Next ${itemName}`}
            >
              <Arrow />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
