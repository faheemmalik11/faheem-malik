'use client'

import { useEffect, useRef, useState } from 'react'

import { Container } from '@/components/primitives/container'

/** How long the page must hold still before the bar steps aside. */
const REST_AFTER = 1200

const sections = [
  { id: 'home-identity', index: '01', label: 'Identity' },
  { id: 'selected-work', index: '02', label: 'Selected Work' },
  { id: 'home-testimonials', index: '03', label: 'Testimonials' },
  { id: 'home-writing', index: '04', label: 'Writing' },
  { id: 'home-journey', index: '05', label: 'Journey' },
  { id: 'home-connection', index: '06', label: 'Connection' },
]

/** The chapter's marker row: the heading's parent carries the number and the divider line. */
function markerOf(id: string) {
  const el = document.getElementById(id)
  return el && el.tagName === 'H2' ? el.parentElement : el
}

/**
 * A compact bar that slides in once the page header has scrolled away, listing the
 * homepage's chapters. A chapter that is not on the page (no testimonials yet, say) is
 * left out. Choosing one scrolls its marker row to just under the bar, measured at click
 * time, so it lands in the same place whether the section is far away or already in view.
 */
export function SectionNav() {
  const bar = useRef<HTMLElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [pastHeader, setPastHeader] = useState(false)
  const [resting, setResting] = useState(false)
  const [present, setPresent] = useState<string[]>([])
  const [active, setActive] = useState<string | null>(null)

  // Read after mount: which chapters exist depends on what has been published.
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      setPresent(sections.filter((s) => document.getElementById(s.id)).map((s) => s.id)),
    )
    return () => cancelAnimationFrame(frame)
  }, [])

  // Shown once the site header is fully above the viewport.
  useEffect(() => {
    const header = document.querySelector('body header')
    if (!header) return
    const observer = new IntersectionObserver(([entry]) =>
      setPastHeader(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0),
    )
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  // The bar is there while you are moving through the page and steps aside once you stop,
  // so it does not sit over the section you came for. Any scroll brings it straight back;
  // it stays only while a keyboard user is focused on a link, never because of a click or
  // a resting pointer.
  useEffect(() => {
    let timer = 0
    const rest = () => {
      if (bar.current?.querySelector(':focus-visible')) {
        timer = window.setTimeout(rest, REST_AFTER)
        return
      }
      setResting(true)
    }
    const onScroll = () => {
      setResting(false)
      window.clearTimeout(timer)
      timer = window.setTimeout(rest, REST_AFTER)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const visible = pastHeader && !resting

  // The current chapter is the last one whose marker has reached a line a third of the
  // way down the viewport; at the very bottom of the page it is the last chapter.
  useEffect(() => {
    if (!present.length) return
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.35
      let current: string | null = null
      for (const id of present) {
        const marker = markerOf(id)
        if (marker && marker.getBoundingClientRect().top <= line) current = id
      }
      const doc = document.documentElement
      if (window.scrollY + window.innerHeight >= doc.scrollHeight - 2) current = present[present.length - 1]
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [present])

  // On narrow screens the list scrolls sideways inside the bar; keep the current chapter in view.
  useEffect(() => {
    const item = list.current?.querySelector<HTMLElement>('[aria-current="location"]')
    const scroller = list.current
    if (!item || !scroller) return
    const left = item.offsetLeft - (scroller.clientWidth - item.offsetWidth) / 2
    scroller.scrollTo({ left, behavior: 'smooth' })
  }, [active])

  const go = (event: React.MouseEvent, id: string) => {
    const marker = markerOf(id)
    if (!marker) return
    event.preventDefault()
    const top = marker.getBoundingClientRect().top + window.scrollY - (bar.current?.offsetHeight ?? 0)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <nav
      ref={bar}
      aria-label="Sections"
      aria-hidden={!visible}
      inert={!visible}
      className={`fixed inset-x-0 top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md transition-[transform,opacity] ease-(--ease-out) motion-reduce:transition-none ${
        visible ? 'translate-y-0 opacity-100 duration-200' : '-translate-y-full opacity-0 duration-500'
      }`}
    >
      <Container width="wide">
        <ul
          ref={list}
          className="-mx-(--gutter) flex gap-x-1 overflow-x-auto overscroll-x-contain px-(--gutter) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0"
        >
          {sections
            .filter((s) => present.includes(s.id))
            .map((s) => {
              const current = active === s.id
              return (
                <li key={s.id} className="shrink-0">
                  <a
                    href={`#${s.id}`}
                    onClick={(event) => go(event, s.id)}
                    aria-current={current ? 'location' : undefined}
                    className="group relative flex items-baseline gap-2 px-2.5 py-3.5 text-ink-muted transition-colors duration-200 hover:text-ink focus-visible:outline-offset-[-3px] aria-[current=location]:text-ink sm:px-3"
                  >
                    <span
                      aria-hidden
                      className="label tabular-nums text-ink-subtle transition-colors duration-200 group-hover:text-accent group-aria-[current=location]:text-accent"
                    >
                      {s.index}
                    </span>
                    <span className="label whitespace-nowrap text-inherit">{s.label}</span>
                    <span
                      aria-hidden
                      className="absolute inset-x-2.5 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-300 ease-(--ease-out) group-hover:scale-x-100 group-aria-[current=location]:scale-x-100 sm:inset-x-3"
                    />
                  </a>
                </li>
              )
            })}
        </ul>
      </Container>
    </nav>
  )
}
