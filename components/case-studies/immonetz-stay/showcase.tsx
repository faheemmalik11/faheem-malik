'use client'

import { useState } from 'react'

import { Checks, DetailList, Note, toneText } from '../showcase/primitives'
import { Showcase } from '../showcase/showcase'
import type { Mark, Row, Selection, ShowcaseConfig, Tone } from '../showcase/types'
import {
  invoices,
  stages,
  stateCopy,
  transactions,
  type Field,
  type Invoice,
  type MatchState,
} from './data'

type FieldKey = 'supplier' | 'number' | 'date' | 'total'
const fieldKeys: FieldKey[] = ['supplier', 'number', 'date', 'total']

const byInvoice = new Map(invoices.map((invoice) => [invoice.id, invoice]))
const stateTone: Record<MatchState, Tone> = { confirmed: 'positive', suggested: 'warning', allocated: 'accent', open: 'muted' }
const stateMark: Record<MatchState, Mark> = { confirmed: 'done', suggested: 'review', allocated: 'done', open: 'open' }
const stageIcons = { ingest: 'file', extract: 'sparkle', sync: 'bank', reconcile: 'check' } as const

const flaggedFields = (invoice: Invoice) => fieldKeys.filter((key) => invoice[key].flagged)
const isApproved = (invoice: Invoice) => invoice.approval.every((step) => step.pass === true)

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
  meta: invoice.total.value.replace(' €', ''),
  status: { label: stateCopy[invoice.state].label, tone: stateTone[invoice.state] },
  mark: stateMark[invoice.state],
}))

export const immonetzStay: ShowcaseConfig = {
  description:
    'An interactive illustration of the Immonetz and Stäy finance workflow with fictional sample records: invoices arrive, AI extracts and checks their data, each invoice is approved, bank transactions sync, and a person confirms or allocates each payment.',
  window: {
    title: 'immonetz.stay',
    context: { label: 'Company', value: 'Bergsicht Immobilien GmbH' },
    status: { label: 'Healthy', tone: 'positive' },
  },
  theme: { accent: '#15605c' },
  intro:
    'An invoice is read, checked and approved, a payment arrives, and a person confirms the match. Choose a stage, an invoice or a payment.',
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
              { label: 'Source', value: invoice.source, mono: false },
              { label: 'Received', value: invoice.received },
              {
                label: 'Duplicates',
                value: invoice.duplicatesSkipped
                  ? `${invoice.duplicatesSkipped} resent copy skipped, same supplier and number`
                  : 'None found',
                tone: invoice.duplicatesSkipped ? 'accent' : 'muted',
                mono: false,
              },
            ]}
          />
        ) : (
          <Note>Not a supplier invoice. Rent arrives through the bank, not the inbox.</Note>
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
                : { label: 'Invoice', value: 'Incoming rent, no supplier invoice', tone: 'muted', mono: false },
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
        if (!invoice)
          return (
            <Note>
              Payments with no invoice stay on the open-items list until someone requests a receipt or marks them as
              not needing one.
            </Note>
          )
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
    const flagged = flaggedFields(invoice).length
    const approvedInFull = isApproved(invoice)
    return {
      title: `Trace · ${invoice.number.value}`,
      events: [
        {
          name: flagged ? 'extract.flagged' : 'extract.checked',
          note: flagged ? `${flagged} field to check` : 'all checks passed',
          done: true,
          tone: flagged ? 'warning' : undefined,
        },
        {
          name: approvedInFull ? 'approval.final' : 'approval.pending',
          note: approvedInFull ? 'supervisor' : 'waiting for supervisor',
          done: approvedInFull,
          tone: approvedInFull ? undefined : 'warning',
        },
        {
          name: tx ? 'bank.payment' : 'bank.waiting',
          note: tx ? `${tx.booked} ${tx.amount}` : 'nothing yet',
          done: Boolean(tx),
        },
        {
          name: `match.${invoice.state}`,
          note: invoice.number.value,
          done: invoice.state === 'confirmed' || invoice.state === 'allocated',
          tone: stateTone[invoice.state],
        },
      ],
    }
  },
}

function Extraction({ invoice }: { invoice: Invoice }) {
  const [hovered, setHovered] = useState<FieldKey | null>(null)
  const flagged = flaggedFields(invoice)

  return (
    <div key={invoice.id} className="swap flex flex-1 flex-col gap-4 px-4 py-3.5 @xl:px-5">
      <p className="flex flex-wrap items-center gap-x-2 font-mono text-caption whitespace-nowrap text-ink-muted">
        <span className={toneText.positive}>✓ parsed</span>
        <span aria-hidden>·</span>
        {flagged.length ? (
          <span className={toneText.warning}>{flagged.length} to check</span>
        ) : (
          <span className={toneText.positive}>all clear</span>
        )}
      </p>

      <dl className="space-y-1.5" onMouseLeave={() => setHovered(null)}>
        {fieldKeys.map((key) => (
          <FieldRow key={key} field={invoice[key]} onHover={() => setHovered(key)} active={hovered === key} />
        ))}
      </dl>

      <div className="space-y-2">
        <Checks items={invoice.validation} />
        <Checks items={invoice.approval} />
      </div>

      <DocumentSketch invoice={invoice} highlight={hovered} />
    </div>
  )
}

function FieldRow({ field, active, onHover }: { field: Field; active: boolean; onHover: () => void }) {
  return (
    <div
      onMouseEnter={onHover}
      className={`-mx-1.5 grid grid-cols-[4.5rem_1fr_auto] items-baseline gap-2 rounded-[3px] px-1.5 py-0.5 transition-colors duration-150 ${
        active ? 'bg-paper' : ''
      }`}
    >
      <dt className="text-caption text-ink-muted">{field.label}</dt>
      <dd className={`truncate text-caption font-medium ${field.flagged ? toneText.warning : 'text-ink'}`}>
        {field.value}
      </dd>
      <dd className={`font-mono text-caption ${field.flagged ? toneText.warning : toneText.positive}`}>
        {field.flagged ? 'check' : '✓'}
      </dd>
    </div>
  )
}

/** The invoice as the model read it, with the region the hovered field came from outlined. */
function DocumentSketch({ invoice, highlight }: { invoice: Invoice; highlight: FieldKey | null }) {
  const box = (key: FieldKey) =>
    `rounded-[2px] transition-colors duration-150 ${
      highlight === key ? 'bg-(--sc-accent)/15 outline outline-1 outline-(--sc-accent)/50' : ''
    }`
  return (
    <div
      aria-hidden
      className="mt-auto rounded-[3px] border border-line bg-window p-3 font-mono text-caption leading-tight text-ink-muted shadow-[0_6px_16px_-10px_rgba(26,25,23,0.25)]"
    >
      <span className={`block truncate p-1 font-sans font-medium text-ink ${box('supplier')}`}>{invoice.supplier.value}</span>
      <div className="flex justify-between gap-2">
        <span className={`p-1 ${box('number')}`}>{invoice.number.value}</span>
        <span className={`p-1 ${box('date')}`}>{invoice.date.value}</span>
      </div>
      <ul className="mt-2 space-y-1 border-t border-line px-1 pt-2">
        {invoice.lines.map(([description, amount]) => (
          <li key={description} className="flex justify-between gap-3">
            <span className="truncate">{description}</span>
            <span className="shrink-0 tabular-nums">{amount}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex justify-end border-t border-line pt-2">
        <span className={`p-1 text-ink ${box('total')}`}>{invoice.total.value}</span>
      </div>
    </div>
  )
}

export function ImmonetzStayShowcase() {
  return <Showcase config={immonetzStay} />
}
