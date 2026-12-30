'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

/**
 * Two lines of the description, the second fading out, so every card is the same height.
 * The chevron opens the rest. The full text is always in the DOM, so screen readers and
 * search engines get all of it. The chevron is hidden when the text already fits.
 */
export function TalkSummary({ children, labelled = false }: { children: ReactNode; labelled?: boolean }) {
  const [open, setOpen] = useState(false)
  const [fits, setFits] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    const element = body.current
    if (!element) return
    // Measured only while collapsed, and again whenever the box changes size, which covers
    // first being shown after rendering hidden (in the closed theatre, it measures zero).
    const measure = () => {
      if (!element.classList.contains('is-open')) setFits(element.scrollHeight <= element.clientHeight + 1)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const chevron = (
    <svg
      aria-hidden
      width="12"
      height="12"
      viewBox="0 0 12 12"
      className={`transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
    >
      <path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
  const toggle = fits ? null : (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={id}
      aria-label={labelled ? undefined : open ? 'Show less of the description' : 'Read the full description'}
      onClick={() => setOpen((value) => !value)}
      className={labelled ? 'talk-more' : 'talk-expand'}
    >
      {labelled ? (open ? 'Show less' : 'Read more') : null}
      {chevron}
    </button>
  )
  const text = (
    <div id={id} ref={body} className={`talk-summary min-w-0 flex-1 ${open ? 'is-open' : fits ? 'fits' : ''}`}>
      {children}
    </div>
  )

  // On a card the chevron sits beside the text; in the theatre a labelled control sits below.
  return labelled ? (
    <div>
      {text}
      {toggle}
    </div>
  ) : (
    <div className="flex items-start gap-3">
      {text}
      {toggle}
    </div>
  )
}
