import type { ReactNode } from 'react'

import type { Mark, Tone } from './types'

// `accent` comes from the project; the shared meanings are fixed so they read the same in
// every case study and stay legible on white whatever the project colour is.
export const toneText: Record<Tone, string> = {
  ink: 'text-ink',
  muted: 'text-ink-muted',
  accent: 'text-(--sc-accent)',
  positive: 'text-positive',
  warning: 'text-warning',
  danger: 'text-danger',
}

export const toneFill: Record<Tone, string> = {
  ink: 'bg-ink',
  muted: 'bg-ink-subtle',
  accent: 'bg-(--sc-accent)',
  positive: 'bg-[#2f8a63]',
  warning: 'bg-[#c49a4c]',
  danger: 'bg-[#c25a4a]',
}

/** The project colour at a whisper, for selected rows and active stages. */
export const accentWash = 'bg-[color-mix(in_oklab,var(--sc-accent)_8%,transparent)]'
export const accentWashBelowLaptop = '@max-3xl:bg-[color-mix(in_oklab,var(--sc-accent)_8%,transparent)]'

/** Label/value pairs at a panel's foot. */
export function DetailList({
  items,
}: {
  items: Array<{ label: string; value: ReactNode; tone?: Tone; mono?: boolean }>
}) {
  return (
    <dl className="grid grid-cols-[5.5rem_1fr] gap-x-2 gap-y-1 text-caption">
      {items.map((item) => (
        <div key={item.label} className="contents">
          <dt className="text-ink-muted">{item.label}</dt>
          <dd
            className={`truncate ${item.mono === false ? '' : 'font-mono text-caption'} ${
              toneText[item.tone ?? 'ink']
            }`}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** The checks behind an outcome: passed, failed, or simply noted. */
export function Checks({ items }: { items: Array<{ label: string; pass: boolean | null }> }) {
  return (
    <ul className="space-y-0.5 font-mono text-caption">
      {items.map((check) => (
        <li key={check.label} className="flex gap-2">
          <span
            aria-hidden
            className={
              check.pass === true ? toneText.positive : check.pass === false ? toneText.warning : 'text-ink-muted'
            }
          >
            {check.pass === true ? '✓' : check.pass === false ? '✗' : '·'}
          </span>
          <span className="sr-only">
            {check.pass === true ? 'passed:' : check.pass === false ? 'failed:' : 'note:'}
          </span>
          <span className="text-ink-muted">{check.label}</span>
        </li>
      ))}
    </ul>
  )
}

/** A single value against a threshold, so the bar answers a question rather than decorating. */
export function Meter({
  label,
  value,
  threshold,
  display,
}: {
  label: string
  value: number
  threshold?: number
  display: string
}) {
  const low = threshold !== undefined && value < threshold
  return (
    <div>
      <div className="flex items-baseline justify-between font-mono text-caption text-ink-muted">
        <span>{label}</span>
        <span className={`tabular-nums ${low ? toneText.warning : 'text-ink'}`}>{display}</span>
      </div>
      <div className="relative mt-1.5 h-1 rounded-full bg-surface-strong">
        <div
          className={`h-full rounded-full transition-[width] duration-300 ${low ? toneFill.warning : toneFill.accent} opacity-80`}
          style={{ width: `${Math.min(value, 1) * 100}%` }}
        />
        {threshold !== undefined ? (
          <span aria-hidden className="absolute -top-1 h-3 w-px bg-ink-subtle" style={{ left: `${threshold * 100}%` }} />
        ) : null}
      </div>
    </div>
  )
}

/** A few headline figures side by side. */
export function Stats({ items }: { items: Array<{ label: string; value: string; tone?: Tone }> }) {
  return (
    <dl className="grid grid-cols-3 gap-2">
      {items.map((item) => (
        <div key={item.label} className="rounded-[3px] border border-line px-2.5 py-2">
          <dd className={`text-body font-medium tabular-nums leading-none ${toneText[item.tone ?? 'ink']}`}>
            {item.value}
          </dd>
          <dt className="mt-1.5 text-caption leading-tight text-ink-muted">{item.label}</dt>
        </div>
      ))}
    </dl>
  )
}

/** A small column chart. The last bar is the current period and carries the accent. */
export function Bars({ values, labels, caption }: { values: number[]; labels: string[]; caption: string }) {
  const max = Math.max(...values, 1)
  return (
    <figure>
      <div className="flex h-16 items-end gap-1.5" role="img" aria-label={caption}>
        {values.map((value, i) => (
          <div key={labels[i]} className="flex h-full flex-1 flex-col justify-end">
            <div
              className={`w-full rounded-[2px] transition-[height] duration-300 ${
                i === values.length - 1 ? toneFill.accent : 'bg-[color-mix(in_oklab,var(--sc-accent)_22%,var(--color-window))]'
              }`}
              style={{ height: `${Math.max((value / max) * 100, 6)}%` }}
            />
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-1.5 flex gap-1.5">
        {labels.map((label) => (
          <span key={label} className="flex-1 text-center font-mono text-caption text-ink-muted">
            {label}
          </span>
        ))}
      </div>
    </figure>
  )
}

const markTone: Record<Mark, Tone> = {
  done: 'positive',
  review: 'warning',
  open: 'muted',
  running: 'accent',
  failed: 'danger',
}

export function MarkIcon({ mark }: { mark: Mark }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className={`size-4 shrink-0 ${toneText[markTone[mark]]}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    >
      {mark === 'running' ? (
        // A quarter arc, still: it reads as "in progress" without spinning for attention.
        <>
          <circle cx="8" cy="8" r="6.5" opacity="0.25" />
          <path d="M8 1.5a6.5 6.5 0 0 1 6.5 6.5" />
        </>
      ) : (
        <circle cx="8" cy="8" r="6.5" strokeDasharray={mark === 'open' ? '2 2.2' : undefined} />
      )}
      {mark === 'done' ? <path d="m5.2 8.2 1.9 1.9 3.8-4" /> : null}
      {mark === 'review' ? <path d="M5.5 8h.01M8 8h.01M10.5 8h.01" strokeWidth="1.8" /> : null}
      {mark === 'failed' ? <path d="M6 6l4 4M10 6l-4 4" /> : null}
    </svg>
  )
}

/** Prose at a panel's foot: what the selection means. */
export function Note({ lead, tone = 'ink', children }: { lead?: string; tone?: Tone; children: ReactNode }) {
  return (
    <p className="text-caption leading-snug text-ink-muted">
      {lead ? <span className={`font-medium ${toneText[tone]}`}>{lead}</span> : null}
      {lead ? ' ' : null}
      {children}
    </p>
  )
}

// The card on the homepage opens the case study on double-click; two quick clicks on a
// control must not count as that.
export function Controls({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-1.5" onDoubleClick={(event) => event.stopPropagation()}>
      {children}
    </div>
  )
}

export function ActionButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <Controls>
      <button
        type="button"
        onClick={onClick}
        className="min-h-11 w-full rounded-[3px] bg-(--sc-accent) px-3 text-caption font-medium text-window transition-opacity duration-150 hover:opacity-90"
      >
        {children}
      </button>
    </Controls>
  )
}

export function PanelLabel({ children }: { children: ReactNode }) {
  return <p className="mb-1.5 font-mono text-caption uppercase tracking-label text-ink-muted">{children}</p>
}
