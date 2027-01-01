'use client'

import { useEffect, useRef, useState } from 'react'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ChapterHead } from '@/components/site/chapter-head'
import { SkillMark } from '@/components/site/skill-mark'
import type { SkillIcon } from '@/lib/skill-icons'
import { skillRings } from '@/lib/skill-rings'

type RingKey = (typeof skillRings)[number]['key']
type Selection = { ring: RingKey; name: string | null }

// Where each ring starts, in turns, so nodes on neighbouring rings do not begin side by side.
const START: Record<RingKey, number> = { inner: -0.13, middle: 0.02, outer: -0.06 }

/** A node's resting place on its circle. The ring's CSS supplies the radius. */
function place(ring: RingKey, index: number, count: number) {
  const angle = (START[ring] + index / count) * Math.PI * 2
  return { '--x': Math.cos(angle).toFixed(4), '--y': Math.sin(angle).toFixed(4) } as React.CSSProperties
}

/**
 * The tools as three orbits beside the list that reads them. The list carries the meaning;
 * pointing at a group or a tool in either place lights its orbit and brings it to rest.
 */
export function SkillsOrbit({ icons }: { icons: Record<string, SkillIcon> }) {
  const [hovered, setHovered] = useState<Selection | null>(null)
  const [locked, setLocked] = useState<Selection | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const rate = useRef(1)

  const rings = skillRings
    .map((ring) => ({ ...ring, names: ring.names.filter((name) => icons[name]) }))
    .filter((ring) => ring.names.length)

  const active = hovered ?? locked
  const halted = active !== null

  // The rotation itself is a CSS animation, so the compositor runs it. This only eases its
  // speed down to rest and back, which `animation-play-state` would do with a jolt.
  useEffect(() => {
    const turns = root.current
      ?.getAnimations({ subtree: true })
      .filter((animation) => animation instanceof CSSAnimation && animation.animationName === 'orbit-turn')
    if (!turns?.length) return

    const from = rate.current
    const to = halted ? 0 : 1
    let frame = 0
    let start = 0
    const ease = (now: number) => {
      start ||= now
      const t = Math.min((now - start) / 450, 1)
      rate.current = from + (to - from) * (1 - (1 - t) ** 3)
      for (const turn of turns) turn.updatePlaybackRate(rate.current)
      if (t < 1) frame = requestAnimationFrame(ease)
    }
    frame = requestAnimationFrame(ease)
    return () => cancelAnimationFrame(frame)
  }, [halted])

  // A tapped selection is let go by tapping anywhere else.
  useEffect(() => {
    if (!locked) return
    const release = (event: PointerEvent) => {
      if (!(event.target as Element).closest('[data-skill-control]')) setLocked(null)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLocked(null)
    }
    document.addEventListener('pointerdown', release)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', release)
      document.removeEventListener('keydown', escape)
    }
  }, [locked])

  if (!rings.length) return null

  const same = (a: Selection | null, b: Selection) => a?.ring === b.ring && a.name === b.name

  /** Pointer, keyboard and tap behaviour for anything that selects a group or a tool. */
  const control = (selection: Selection, onLeave: Selection | null = null) => ({
    'data-skill-control': true,
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === 'mouse') setHovered(selection)
    },
    onPointerLeave: (event: React.PointerEvent) => {
      if (event.pointerType === 'mouse') setHovered(onLeave)
    },
    onFocus: (event: React.FocusEvent) => {
      if (event.target.matches(':focus-visible')) setHovered(selection)
    },
    onBlur: () => setHovered(null),
    onClick: (event: React.MouseEvent) => {
      event.stopPropagation()
      if (same(locked, selection)) setHovered(null)
      setLocked(same(locked, selection) ? null : selection)
    },
  })

  return (
    <Section tone="strong" spacing="compact" className="grain" aria-labelledby="home-skills">
      <Container width="wide">
        <ChapterHead label="Skills" id="home-skills" href="/about#about-skills" action="All skills" />

        <div ref={root} className="mt-8 grid grid-cols-4 items-center gap-x-6 gap-y-8 lg:grid-cols-12 lg:gap-x-8">
          <ul className="order-2 col-span-4 space-y-5 lg:order-1 lg:col-span-6">
            {rings.map((ring) => {
              const lit = active?.ring === ring.key
              const group: Selection = { ring: ring.key, name: null }
              return (
                <li
                  key={ring.key}
                  data-skill-control
                  data-lit={lit || undefined}
                  data-dimmed={(active && !lit) || undefined}
                  onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(group)}
                  onPointerLeave={(event) => event.pointerType === 'mouse' && setHovered(null)}
                  className="orbit-group"
                >
                  <h3>
                    <button
                      type="button"
                      aria-pressed={same(locked, group)}
                      {...control(group, group)}
                      className="w-full cursor-pointer text-left text-h3 font-medium text-ink"
                    >
                      {ring.label}
                    </button>
                  </h3>
                  <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                    {ring.names.map((name) => {
                      const tool: Selection = { ring: ring.key, name }
                      return (
                        <li key={name}>
                          <button
                            type="button"
                            aria-pressed={same(locked, tool)}
                            {...control(tool, group)}
                            className={`cursor-pointer text-body underline decoration-1 underline-offset-[0.3em] transition-colors duration-200 ${
                              active?.name === name ? 'text-ink decoration-accent' : 'text-ink-muted decoration-transparent'
                            }`}
                          >
                            {name}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </li>
              )
            })}
          </ul>

          {/* Decorative twin of the list: pointer friendly, and hidden from assistive technology. */}
          <div aria-hidden className="orbit order-1 col-span-4 lg:order-2 lg:col-span-6">
            {rings.map((ring) => (
              <div
                key={ring.key}
                data-lit={active?.ring === ring.key || undefined}
                data-dimmed={(active && active.ring !== ring.key) || undefined}
                className={`orbit-ring orbit-${ring.key}`}
              >
                <span className="orbit-line" />
                <div className="orbit-turn">
                  {ring.names.map((name, i) => (
                    <span key={name} className="orbit-slot" style={place(ring.key, i, ring.names.length)}>
                      <span className="orbit-turn orbit-upright">
                        <button
                          type="button"
                          tabIndex={-1}
                          {...control({ ring: ring.key, name })}
                          data-active={active?.name === name || undefined}
                          className="orbit-node"
                        >
                          <SkillMark icon={icons[name]} className="size-4 sm:size-5" />
                        </button>
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            ))}

            <div className="orbit-core">
              <p
                key={active?.name ?? 'idle'}
                className={`swap ${
                  active?.name ? 'text-small font-medium text-ink sm:text-body' : 'font-serif text-small font-light italic text-ink sm:text-h3'
                }`}
              >
                {active?.name ?? 'What I build with'}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  )
}
