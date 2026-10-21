import type { ReactNode } from 'react'

import type { IconName } from './icons'

/**
 * How a value reads. `accent` is the project's own colour; the rest are shared meanings so
 * every case study says "fine", "look at this" and "not yet" the same way.
 */
export type Tone = 'ink' | 'muted' | 'accent' | 'positive' | 'warning' | 'danger'

/** A status drawn as a small mark beside a row: done, needs a look, open, or running. */
export type Mark = 'done' | 'review' | 'open' | 'running' | 'failed'

/**
 * One record in a panel. Rows that share a `thread` belong to the same story (an invoice,
 * its payment and its reconciliation; a player, their uploads and their jobs). Selecting
 * any row follows its thread through every panel.
 */
export type Row = {
  id: string
  thread: string
  title: string
  /** Set in the mono face: file names, IDs, keys. */
  titleMono?: boolean
  subtitle?: string
  meta?: string
  metaTone?: Tone
  /** A short word under the meta, such as a state. */
  status?: { label: string; tone: Tone }
  icon?: IconName
  mark?: Mark
  /** 0–1. Drawn as a hairline under the row, for work in progress. */
  progress?: number
  /** Shown on the row when it is part of the selected thread but not the selected row. */
  linkLabel?: string
}

/** What a panel's own renderers receive: the selection, and a way to change it. */
export type Selection = {
  /** The row the visitor chose. */
  focus: string
  /** The story it belongs to. */
  thread: string
  select: (rowId: string) => void
}

export type Panel = {
  stage: string
  title: string
  /** A small tag beside the title, such as "AI" or "BullMQ". */
  tag?: string
  count?: number | string
  rows?: Row[]
  /** Content of its own, instead of or after the rows. */
  view?: (selection: Selection) => ReactNode
  /** The box at the panel's foot, describing the selection. */
  detail?: (selection: Selection) => ReactNode
}

export type Stage = {
  id: string
  command: string
  summary: string
  /** One or two sentences: what happens here and the engineering decision behind it. */
  detail: string
  icon: IconName
}

export type TraceEvent = { name: string; note: string; done: boolean; tone?: Tone }

export type ShowcaseConfig = {
  /** Read by screen readers in place of the visual. */
  description: string
  window: {
    title: string
    context?: { label: string; value: string }
    status?: { label: string; tone: Tone }
  }
  theme: {
    /** The project's colour. Links, selection and "done" use it. */
    accent: string
  }
  /** The explanation shown before any stage is chosen. */
  intro: string
  stages: Stage[]
  /** One per stage, in stage order. */
  panels: Panel[]
  /** The row selected when the page opens. */
  initialFocus: string
  trace?: (selection: Selection) => { title: string; events: TraceEvent[] }
}
