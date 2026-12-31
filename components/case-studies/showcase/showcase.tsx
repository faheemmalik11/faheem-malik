'use client'

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'

import { Icon } from './icons'
import { MarkIcon, accentWash, accentWashBelowLaptop, toneFill, toneText } from './primitives'
import type { Panel as PanelSpec, Row, Selection, ShowcaseConfig, Stage, TraceEvent } from './types'

/**
 * A case study told as a small working product: stages along the top, one panel per stage,
 * and records that share a thread lighting up together. Everything project-specific comes in
 * through `config`; this file only knows how such a window behaves.
 */
/** Matches Tailwind's `@3xl` (48rem): below it the window shows one stage at a time. */
const COMPACT_BELOW = 768

/** Long enough to read a record, short enough that the window reads as running. */
const AUTOPLAY_MS = 3600

export const windowTokens = {
  '--color-line': 'var(--color-window-line)',
}

export function Showcase({ config }: { config: ShowcaseConfig }) {
  const [activeStage, setActiveStage] = useState<string | null>(null)
  const [previewStage, setPreviewStage] = useState<string | null>(null)
  const [focus, setFocus] = useState(config.initialFocus)
  const root = useRef<HTMLDivElement>(null)

  const threadOf = useMemo(() => {
    const map = new Map<string, string>()
    for (const panel of config.panels) for (const row of panel.rows ?? []) map.set(row.id, row.thread)
    return map
  }, [config.panels])

  // The window demonstrates itself: it walks through its records until a visitor takes
  // over, and only while it is on screen, pointed at, or focused, so it never competes
  // with reading. A click hands control over for good.
  const [taken, setTaken] = useState(false)
  const [held, setHeld] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const recordIds = useMemo(
    () => config.panels.find((panel) => panel.rows)?.rows?.map((row) => row.id) ?? [],
    [config.panels],
  )

  useEffect(() => {
    const node = root.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.5 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (taken || held || !onScreen || recordIds.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => {
      setFocus((current) => recordIds[(recordIds.indexOf(current) + 1) % recordIds.length])
    }, AUTOPLAY_MS)
    return () => clearInterval(timer)
  }, [taken, held, onScreen, recordIds])

  const selection: Selection = {
    focus,
    thread: threadOf.get(focus) ?? focus,
    select: (id) => {
      setTaken(true)
      setFocus(id)
    },
  }

  // The window lays itself out by its own width, not the screen's: a narrow card gets the
  // one-stage-at-a-time layout, so something is always chosen there.
  const mobileStage = activeStage ?? config.stages[0].id
  const playing = !taken && !held && onScreen && recordIds.length > 1
  const described = config.stages.find((stage) => stage.id === (previewStage ?? activeStage))
  const trace = config.trace?.(selection)
  const columns = config.panels.length === 3 ? '@5xl:grid-cols-3' : '@5xl:grid-cols-4'

  return (
    <div
      ref={root}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="@container relative overflow-hidden rounded-md border border-line-strong bg-window text-ink shadow-[0_24px_60px_-28px_rgba(26,25,23,0.28),0_2px_6px_-2px_rgba(26,25,23,0.08)]"
      style={{ '--sc-accent': config.theme.accent, ...windowTokens } as CSSProperties}
    >
      <p className="sr-only">{config.description}</p>
      <div className={windowBody}>
        <TitleBar window={config.window} />

        <StageRail
          stages={config.stages}
          active={activeStage}
          shownOnMobile={mobileStage}
          onSelect={(id) =>
            // In the compact layout the chosen stage is the whole view, so it is never cleared.
            setActiveStage((current) =>
              current === id && (root.current?.clientWidth ?? 0) >= COMPACT_BELOW ? null : id,
            )
          }
          onPreview={setPreviewStage}
        />

        <p
          aria-live="polite"
          className="flex min-h-[4.25rem] items-start gap-3 border-b border-line bg-paper/60 px-4 py-3 text-caption leading-relaxed text-ink-muted @xl:min-h-[3.25rem] @xl:px-6"
        >
          <span className="mt-[3px] shrink-0 font-mono text-caption uppercase tracking-label text-ink-muted">
            {described
              ? described.command
              : playing
                ? `live ${recordIds.indexOf(focus) + 1}/${recordIds.length}`
                : 'flow'}
          </span>
          <span>{described ? described.detail : config.intro}</span>
        </p>

        <div className={`grid flex-1 @3xl:grid-cols-2 ${columns}`}>
          {config.panels.map((panel, position) => (
            <Panel
              key={panel.stage}
              panel={panel}
              position={position}
              count={config.panels.length}
              selection={selection}
              hiddenOnMobile={panel.stage !== mobileStage}
              dimmed={activeStage !== null && activeStage !== panel.stage}
              previewed={previewStage === panel.stage}
            />
          ))}
        </div>

        {trace ? <Trace title={trace.title} events={trace.events} /> : null}
      </div>
    </div>
  )
}

/**
 * Every case study window is the same height in its four-column layout, whatever it holds.
 * The figure is the tallest window's content; give the spare room to its main area.
 */
export const windowBody = 'flex flex-col @5xl:min-h-[53.35rem]'

function TitleBar({ window }: { window: ShowcaseConfig['window'] }) {
  return (
    <div className="flex items-center gap-3 border-b border-line px-4 py-3 @xl:px-6">
      <span aria-hidden className="flex gap-1.5">
        <span className="size-[9px] rounded-full bg-line-strong" />
        <span className="size-[9px] rounded-full bg-line-strong" />
        <span className="size-[9px] rounded-full bg-line-strong" />
      </span>
      <span className="font-mono text-caption text-ink">{window.title}</span>
      {window.context ? (
        <span className="ml-auto hidden items-center gap-2 @xl:flex">
          <span className="font-mono text-caption uppercase tracking-label text-ink-muted">
            {window.context.label}
          </span>
          <span className="rounded-[3px] border border-line px-2 py-0.5 font-mono text-caption text-ink">
            {window.context.value}
          </span>
        </span>
      ) : null}
      {window.status ? (
        <span
          className={`ml-auto flex items-center gap-1.5 font-mono text-caption uppercase tracking-label ${
            window.context ? '@xl:ml-3' : ''
          } ${toneText[window.status.tone]}`}
        >
          <span aria-hidden className={`size-1.5 rounded-full ${toneFill[window.status.tone]}`} />
          {window.status.label}
        </span>
      ) : null}
    </div>
  )
}

function StageRail({
  stages,
  active,
  shownOnMobile,
  onSelect,
  onPreview,
}: {
  stages: Stage[]
  active: string | null
  shownOnMobile: string
  onSelect: (id: string) => void
  onPreview: (id: string | null) => void
}) {
  const desktopColumns = stages.length === 3 ? '@3xl:grid-cols-3' : '@3xl:grid-cols-4'
  return (
    <div
      role="group"
      aria-label="Workflow stages"
      className={`grid grid-cols-2 border-b border-line ${desktopColumns}`}
      onMouseLeave={() => onPreview(null)}
    >
      {stages.map((stage, index) => {
        const isActive = active === stage.id
        const isShown = shownOnMobile === stage.id
        return (
          <button
            key={stage.id}
            type="button"
            aria-pressed={isActive}
            aria-current={isShown ? 'step' : undefined}
            onClick={() => onSelect(stage.id)}
            onMouseEnter={() => onPreview(stage.id)}
            onFocus={() => onPreview(stage.id)}
            onBlur={() => onPreview(null)}
            className={`group relative flex min-h-11 items-start gap-2.5 px-4 py-3 text-left transition-colors duration-150 focus-visible:-outline-offset-2 @xl:px-6 @xl:py-4 @max-3xl:[&:nth-child(-n+2)]:border-b @max-3xl:[&:nth-child(-n+2)]:border-line @max-3xl:odd:border-r @max-3xl:odd:border-line ${
              isActive ? accentWash : 'hover:bg-paper'
            } ${isShown ? accentWashBelowLaptop : ''}`}
          >
            <span
              className={`mt-[3px] grid size-7 shrink-0 place-items-center rounded-[4px] border bg-window transition-colors duration-150 ${
                isActive
                  ? 'border-(--sc-accent)/40 text-(--sc-accent)'
                  : 'border-line text-ink-muted group-hover:text-ink'
              } ${isShown ? '@max-3xl:border-(--sc-accent)/40 @max-3xl:text-(--sc-accent)' : ''}`}
            >
              <Icon name={stage.icon} />
            </span>
            <span className="min-w-0">
              <span
                className={`block font-mono text-caption ${isActive ? 'text-(--sc-accent)' : 'text-ink'} ${
                  isShown ? '@max-3xl:text-(--sc-accent)' : ''
                }`}
              >
                {stage.command}
              </span>
              <span className="mt-0.5 block text-caption leading-snug text-ink-muted">{stage.summary}</span>
            </span>
            {index < stages.length - 1 ? (
              // The arrow between stages stays visible without motion: the order is the point.
              <span
                aria-hidden
                className="absolute right-0 top-1/2 z-10 hidden translate-x-1/2 -translate-y-1/2 bg-window px-0.5 font-mono text-caption text-ink-muted @3xl:block"
              >
                →
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

function Panel({
  panel,
  position,
  count,
  selection,
  hiddenOnMobile,
  dimmed,
  previewed,
}: {
  panel: PanelSpec
  /** Column order decides the dividers: two columns on a laptop, all of them on a desktop. */
  position: number
  count: number
  selection: Selection
  hiddenOnMobile: boolean
  dimmed: boolean
  previewed: boolean
}) {
  const headingId = useId()
  const lastRowOnLaptop = position >= count - (count % 2 === 0 ? 2 : 1)
  return (
    <section
      aria-labelledby={headingId}
      data-stage={panel.stage}
      className={`flex min-w-0 flex-col border-line transition-opacity duration-200 ${
        position % 2 === 1 ? '@3xl:border-l' : ''
      } ${lastRowOnLaptop ? '' : '@3xl:border-b @5xl:border-b-0'} ${position > 0 ? '@5xl:border-l' : ''} ${
        hiddenOnMobile ? '@max-3xl:hidden' : ''
      } ${dimmed ? '@3xl:opacity-70 @3xl:hover:opacity-100 @3xl:focus-within:opacity-100' : ''}`}
    >
      <header
        className={`flex items-center justify-between gap-2 border-b border-line px-4 py-2.5 transition-colors duration-150 @xl:px-5 ${
          previewed ? accentWash : ''
        }`}
      >
        <h3 id={headingId} className="font-mono text-caption font-normal uppercase tracking-label text-ink-muted">
          {panel.title}
        </h3>
        <span className="flex items-center gap-2 font-mono text-caption tabular-nums text-ink-muted">
          {panel.tag ? (
            <span className={`rounded-[3px] px-1.5 py-px text-(--sc-accent) ${accentWash}`}>{panel.tag}</span>
          ) : null}
          {panel.count ?? panel.rows?.length}
        </span>
      </header>
      <div className="flex flex-1 flex-col">
        {panel.rows ? <RowList rows={panel.rows} selection={selection} /> : null}
        {panel.view?.(selection)}
        {panel.detail ? (
          <div className="mt-auto border-t border-line bg-paper/60 px-4 py-3 @xl:px-5">{panel.detail(selection)}</div>
        ) : null}
      </div>
    </section>
  )
}

function RowList({ rows, selection }: { rows: Row[]; selection: Selection }) {
  return (
    <ul className="py-1">
      {rows.map((row) => {
        const isFocus = row.id === selection.focus
        const inThread = !isFocus && row.thread === selection.thread
        return (
          <li key={row.id}>
            <button
              type="button"
              aria-pressed={isFocus}
              onClick={() => selection.select(row.id)}
              className={`relative flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors duration-150 focus-visible:-outline-offset-2 @xl:px-5 ${
                isFocus
                  ? `${accentWash} before:absolute before:inset-y-0 before:left-0 before:w-[2px] before:bg-(--sc-accent)`
                  : inThread
                    ? 'bg-paper'
                    : 'hover:bg-paper'
              }`}
            >
              {row.mark ? <MarkIcon mark={row.mark} /> : null}
              {row.icon && !row.mark ? (
                <span className={isFocus ? 'text-(--sc-accent)' : 'text-ink-muted'}>
                  <Icon name={row.icon} className="size-3.5" />
                </span>
              ) : null}
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span
                    className={`truncate ${row.titleMono ? 'font-mono text-caption' : 'text-caption font-medium'} text-ink`}
                  >
                    {row.title}
                  </span>
                  {row.meta ? (
                    <span className={`shrink-0 font-mono text-caption tabular-nums ${toneText[row.metaTone ?? 'muted']}`}>
                      {row.meta}
                    </span>
                  ) : null}
                </span>
                {row.subtitle || row.status || (inThread && row.linkLabel) ? (
                  <span className="mt-0.5 flex items-center justify-between gap-3">
                    <span className={`truncate text-caption ${row.status ? toneText[row.status.tone] : 'text-ink-muted'}`}>
                      {row.status?.label ?? row.subtitle}
                    </span>
                    {inThread && row.linkLabel ? (
                      <span className="shrink-0 font-mono text-caption text-(--sc-accent)">↔ {row.linkLabel}</span>
                    ) : null}
                  </span>
                ) : null}
                {row.progress !== undefined ? (
                  <span aria-hidden className="mt-1.5 block h-px bg-line">
                    <span className={`block h-px ${toneFill.accent}`} style={{ width: `${row.progress * 100}%` }} />
                  </span>
                ) : null}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function Trace({ title, events }: { title: string; events: TraceEvent[] }) {
  return (
    <div className="border-t border-line px-4 py-4 @xl:px-6">
      <p className="font-mono text-caption uppercase tracking-label text-ink-muted">{title}</p>
      <ol className="mt-3 grid gap-x-4 gap-y-3 @sm:grid-cols-2 @5xl:grid-cols-4">
        {events.map((event) => (
          <li key={event.name} className="flex min-w-0 gap-2.5">
            <span
              aria-hidden
              className={`mt-[5px] size-2 shrink-0 rounded-full border ${
                event.done ? 'border-(--sc-accent) bg-(--sc-accent)' : 'border-ink-subtle bg-window'
              }`}
            />
            <span className="min-w-0">
              <span className={`block truncate font-mono text-caption ${toneText[event.tone ?? 'ink']}`}>{event.name}</span>
              <span className="block truncate font-mono text-caption text-ink-muted">{event.note}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** The page-level frame: the window on the page itself, with a grid that fades out behind it. */
export function ShowcaseFrame({ children }: { children: ReactNode }) {
  return (
    <figure className="relative isolate px-(--gutter) py-3 lg:px-0 lg:py-1.5">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-16 -inset-y-10 -z-10 opacity-80 max-lg:hidden"
        style={{
          backgroundImage:
            'linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 70% 60% at center, black 30%, transparent 75%)',
        }}
      />
      {children}
    </figure>
  )
}
