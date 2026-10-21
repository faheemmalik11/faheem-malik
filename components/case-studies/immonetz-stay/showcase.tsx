'use client'

import { useState } from 'react'

import { Checks, DetailList, Meter, Note, toneText } from '../showcase/primitives'
import { ShowcasePreview } from '../showcase/preview'
import { Showcase } from '../showcase/showcase'
import type { Mark, Row, Selection, ShowcaseConfig, Tone } from '../showcase/types'
import {
  CONFIDENCE_FLOOR,
  invoices,
  stages,
  stateCopy,
  transactions,
  type Field,
  type Invoice,
  type MatchState,
} from './data'

type FieldKey = 'vendor' | 'number' | 'date' | 'total'
const fieldKeys: FieldKey[] = ['vendor', 'number', 'date', 'total']

const byInvoice = new Map(invoices.map((invoice) => [invoice.id, invoice]))
const stateTone: Record<MatchState, Tone> = { matched: 'positive', review: 'warning', unmatched: 'muted' }
const stateMark: Record<MatchState, Mark> = { matched: 'done', review: 'review', unmatched: 'open' }
const stageIcons = { ingest: 'file', extract: 'sparkle', sync: 'bank', reconcile: 'check' } as const

const lowestConfidence = (invoice: Invoice) => Math.min(...fieldKeys.map((key) => invoice[key].confidence))

/** The invoice a selection belongs to. Rent and other non-invoice payments have none. */
const invoiceOf = (selection: Selection) => byInvoice.get(selection.thread) ?? null
const transactionOf = (selection: Selection) =>
  transactions.find((tx) => tx.id === selection.focus) ??
  transactions.find((tx) => tx.invoiceId === selection.thread) ??
  null

const invoiceRows: Row[] = invoices.map((invoice) => ({
  id: invoice.id,
  thread: invoice.id,
  title: invoice.file,
  titleMono: true,
  meta: invoice.received,
  icon: 'file',
}))

const transactionRows: Row[] = transactions.map((tx) => ({
  id: tx.id,
  thread: tx.invoiceId ?? tx.id,
  title: tx.counterparty,
  meta: tx.amount,
  metaTone: tx.amount.startsWith('+') ? 'accent' : 'ink',
  subtitle: tx.booked,
  linkLabel: 'invoice',
}))

const reconciliationRows: Row[] = invoices.map((invoice) => ({
  id: `rec-${invoice.id}`,
  thread: invoice.id,
  title: invoice.number.value,
  titleMono: true,
  meta: invoice.total.value.replace('CHF ', ''),
  status: { label: stateCopy[invoice.state].label, tone: stateTone[invoice.state] },
  mark: stateMark[invoice.state],
}))

export const immonetzStay: ShowcaseConfig = {
  description:
    'An interactive illustration of the Immonetz and Stäy finance workflow with fictional sample records: invoices are ingested, their fields extracted, bank transactions synced, and payments reconciled against invoices.',
  window: {
    title: 'immonetz.stay',
    context: { label: 'Tenant', value: 'Haus Bergsicht' },
    status: { label: 'Healthy', tone: 'positive' },
  },
  theme: { accent: '#15605c' },
  intro:
    'A file becomes a record, a payment arrives, and the two are matched. Choose a stage, an invoice or a payment.',
  stages: stages.map((stage) => ({ ...stage, icon: stageIcons[stage.id] })),
  initialFocus: 'inv-1',
  panels: [
    {
      stage: 'ingest',
      title: 'Incoming invoices',
      rows: invoiceRows,
      detail: (selection) => {
        const invoice = invoiceOf(selection)
        return invoice ? (
          <DetailList
            items={[
              { label: 'Source', value: `${invoice.source} · ${invoice.size}` },
              { label: 'SHA-256', value: `${invoice.hash}…` },
              {
                label: 'Resends',
                value: invoice.duplicatesSkipped ? `${invoice.duplicatesSkipped} duplicate skipped by hash` : 'None',
                tone: invoice.duplicatesSkipped ? 'accent' : 'muted',
                mono: false,
              },
            ]}
          />
        ) : (
          <Note>Not an invoice. Rent arrives through the bank, not the inbox.</Note>
        )
      },
    },
    {
      stage: 'extract',
      title: 'Extracted',
      tag: 'AI',
      count: 4,
      view: (selection) => {
        const invoice = invoiceOf(selection)
        return invoice ? <Extraction invoice={invoice} /> : null
      },
    },
    {
      stage: 'sync',
      title: 'Bank transactions',
      rows: transactionRows,
      detail: (selection) => {
        const tx = transactionOf(selection)
        if (!tx) return <Note>No payment for this invoice has arrived yet.</Note>
        const invoice = tx.invoiceId ? byInvoice.get(tx.invoiceId) : null
        return (
          <DetailList
            items={[
              { label: 'Reference', value: tx.reference },
              { label: 'Account', value: tx.account },
              invoice
                ? { label: 'Invoice', value: invoice.number.value, tone: 'accent' }
                : { label: 'Invoice', value: 'Rent received, not an invoice payment', tone: 'muted', mono: false },
            ]}
          />
        )
      },
    },
    {
      stage: 'reconcile',
      title: 'Reconciliation',
      rows: reconciliationRows,
      detail: (selection) => {
        const invoice = invoiceOf(selection)
        if (!invoice) return <Note>Payments without an invoice are left to the ledger they belong to.</Note>
        return (
          <>
            <Note lead={`${stateCopy[invoice.state].label}.`} tone={stateTone[invoice.state]}>
              {stateCopy[invoice.state].meaning}
            </Note>
            <div className="mt-2">
              <Checks items={invoice.checks} />
            </div>
          </>
        )
      },
    },
  ],
  trace: (selection) => {
    const invoice = invoiceOf(selection) ?? invoices[0]
    const tx = transactions.find((item) => item.invoiceId === invoice.id)
    const lowest = lowestConfidence(invoice)
    const flagged = lowest < CONFIDENCE_FLOOR
    return {
      title: `Trace · ${invoice.number.value}`,
      events: [
        { name: 'invoice.received', note: invoice.file, done: true },
        {
          name: flagged ? 'extract.flagged' : 'extract.completed',
          note: `${Math.round(lowest * 100)}% lowest`,
          done: true,
          tone: flagged ? 'warning' : undefined,
        },
        {
          name: tx ? 'bank.payment' : 'bank.waiting',
          note: tx ? `${tx.booked} ${tx.amount}` : 'nothing yet',
          done: Boolean(tx),
        },
        {
          name: `reconcile.${invoice.state}`,
          note: invoice.number.value,
          done: invoice.state === 'matched',
          tone: stateTone[invoice.state],
        },
      ],
    }
  },
}

function Extraction({ invoice }: { invoice: Invoice }) {
  const [hovered, setHovered] = useState<FieldKey | null>(null)
  const flagged = fieldKeys.filter((key) => invoice[key].confidence < CONFIDENCE_FLOOR)
  const lowest = lowestConfidence(invoice)

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-3.5 @xl:px-5">
      <p className="flex items-center gap-2 font-mono text-[11px] text-ink-subtle">
        <span className={toneText.positive}>✓ parsed</span>
        <span aria-hidden>·</span>
        {flagged.length ? (
          <span className={toneText.warning}>
            {flagged.length} field below {CONFIDENCE_FLOOR.toFixed(2)}
          </span>
        ) : (
          <span className={toneText.positive}>✓ all fields trusted</span>
        )}
      </p>

      <dl className="space-y-1.5" onMouseLeave={() => setHovered(null)}>
        {fieldKeys.map((key) => (
          <FieldRow key={key} field={invoice[key]} onHover={() => setHovered(key)} active={hovered === key} />
        ))}
      </dl>

      <Meter
        label="Lowest confidence"
        value={lowest}
        threshold={CONFIDENCE_FLOOR}
        display={`${Math.round(lowest * 100)}%`}
      />

      <DocumentSketch invoice={invoice} highlight={hovered} />
    </div>
  )
}

function FieldRow({ field, active, onHover }: { field: Field; active: boolean; onHover: () => void }) {
  const low = field.confidence < CONFIDENCE_FLOOR
  return (
    <div
      onMouseEnter={onHover}
      className={`-mx-1.5 grid grid-cols-[4.5rem_1fr_auto] items-baseline gap-2 rounded-[3px] px-1.5 py-0.5 transition-colors duration-150 ${
        active ? 'bg-paper' : ''
      }`}
    >
      <dt className="text-[12px] text-ink-subtle">{field.label}</dt>
      <dd className={`truncate text-[13px] font-medium ${low ? toneText.warning : 'text-ink'}`}>{field.value}</dd>
      <dd
        className={`font-mono text-[11px] tabular-nums ${low ? toneText.warning : 'text-ink-subtle'}`}
        aria-label={`confidence ${Math.round(field.confidence * 100)} percent`}
      >
        {field.confidence.toFixed(2)}
      </dd>
    </div>
  )
}

/** A drawn page, with the region the hovered field was read from outlined. */
function DocumentSketch({ invoice, highlight }: { invoice: Invoice; highlight: FieldKey | null }) {
  const box = (key: FieldKey) =>
    `rounded-[2px] transition-colors duration-150 ${
      highlight === key ? 'bg-(--sc-accent)/15 outline outline-1 outline-(--sc-accent)/50' : ''
    }`
  return (
    <div
      aria-hidden
      className="mt-auto rounded-[3px] border border-line bg-paper/70 p-3 font-mono text-[9px] leading-none text-ink-subtle"
    >
      <div className="flex justify-between gap-3">
        <div className={`space-y-1 p-1 ${box('vendor')}`}>
          <div className="h-1.5 w-16 rounded-full bg-ink/25" />
          <div className="h-1 w-12 rounded-full bg-ink/10" />
        </div>
        <div className={`space-y-1 p-1 text-right ${box('number')}`}>
          <span className="block text-ink-muted">{invoice.number.value}</span>
          <span className={`block ${box('date')}`}>{invoice.date.value}</span>
        </div>
      </div>
      <div className="mt-3 space-y-1.5 px-1">
        <div className="h-1 w-full rounded-full bg-ink/10" />
        <div className="h-1 w-4/5 rounded-full bg-ink/10" />
        <div className="h-1 w-3/5 rounded-full bg-ink/10" />
      </div>
      <div className="mt-3 flex justify-end">
        <span className={`p-1 text-[10px] text-ink ${box('total')}`}>{invoice.total.value}</span>
      </div>
    </div>
  )
}

export function ImmonetzStayShowcase() {
  return <Showcase config={immonetzStay} />
}

export function ImmonetzStayPreview({ ratio }: { ratio?: string }) {
  return <ShowcasePreview config={immonetzStay} ratio={ratio} />
}
