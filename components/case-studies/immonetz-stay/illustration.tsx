'use client'

import { useId, useState, type ReactNode } from 'react'

import {
  CONFIDENCE_FLOOR,
  invoices,
  stages,
  stateCopy,
  transactions,
  type Field,
  type Invoice,
  type MatchState,
  type StageId,
  type Transaction,
} from './data'

// Review needs a warm signal that is not the link accent. Kept local: no other page has a
// "needs attention" state, so it does not belong in the site palette yet.
const REVIEW = 'text-[#8a5d12]'

const byInvoice = new Map(invoices.map((invoice) => [invoice.id, invoice]))
const byTransaction = new Map(transactions.map((tx) => [tx.id, tx]))

type FieldKey = 'vendor' | 'number' | 'date' | 'total'
const fieldKeys: FieldKey[] = ['vendor', 'number', 'date', 'total']

export function ImmonetzStayIllustration() {
  const [activeStage, setActiveStage] = useState<StageId | null>(null)
  const [previewStage, setPreviewStage] = useState<StageId | null>(null)
  const [invoiceId, setInvoiceId] = useState('inv-1')
  const [transactionId, setTransactionId] = useState<string | null>('tx-1')

  const invoice = byInvoice.get(invoiceId)!
  const transaction = transactionId ? byTransaction.get(transactionId) ?? null : null

  // A phone shows one stage at a time, so something is always chosen there.
  const mobileStage = activeStage ?? 'ingest'
  const describedStage = stages.find((stage) => stage.id === (previewStage ?? activeStage))

  const selectInvoice = (id: string) => {
    setInvoiceId(id)
    setTransactionId(byInvoice.get(id)?.transactionId ?? null)
  }
  const selectTransaction = (id: string) => {
    setTransactionId(id)
    const linked = byTransaction.get(id)?.invoiceId
    if (linked) setInvoiceId(linked)
  }

  const panelState = (id: StageId) => ({
    stage: id,
    position: stages.findIndex((stage) => stage.id === id),
    hiddenOnMobile: id !== mobileStage,
    dimmed: activeStage !== null && activeStage !== id,
    previewed: previewStage === id,
  })

  return (
    <figure className="relative bg-surface px-3 py-6 sm:px-6 sm:py-10 lg:px-10 lg:py-14">
      <GridPaper />
      <div className="relative overflow-hidden rounded-md border border-line-strong bg-white text-ink shadow-[0_12px_32px_-8px_rgba(26,25,23,0.14)]">
        <TitleBar />

        <StageRail
          active={activeStage}
          shownOnMobile={mobileStage}
          onSelect={(id) =>
            // On a phone the chosen stage is the whole view, so it is never cleared there.
            setActiveStage((current) =>
              current === id && window.matchMedia('(min-width: 64rem)').matches ? null : id,
            )
          }
          onPreview={setPreviewStage}
        />

        <p
          aria-live="polite"
          className="flex min-h-[4.25rem] items-start gap-3 border-b border-line bg-paper/60 px-4 py-3 text-[13px] leading-relaxed text-ink-muted sm:min-h-[3.25rem] sm:px-6"
        >
          <span className="mt-[3px] shrink-0 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">
            {describedStage ? describedStage.command : 'flow'}
          </span>
          <span>
            {describedStage
              ? describedStage.detail
              : 'A file becomes a record, a payment arrives, and the two are matched. Choose a stage, an invoice or a payment.'}
          </span>
        </p>

        <div className="grid lg:grid-cols-2 xl:grid-cols-4">
          <Panel {...panelState('ingest')} title="Incoming invoices" count={invoices.length}>
            <InvoiceList selected={invoice.id} onSelect={selectInvoice} />
            <IngestDetail invoice={invoice} />
          </Panel>
          <Panel
            {...panelState('extract')}
            title="Extracted"
            count={<span className="rounded-[3px] bg-accent/10 px-1.5 py-px text-accent">AI</span>}
          >
            <Extraction invoice={invoice} />
          </Panel>
          <Panel {...panelState('sync')} title="Bank transactions" count={transactions.length}>
            <TransactionList
              selected={transaction?.id ?? null}
              linkedInvoice={invoice.id}
              onSelect={selectTransaction}
            />
            <TransactionDetail transaction={transaction} />
          </Panel>
          <Panel {...panelState('reconcile')} title="Reconciliation" count={invoices.length}>
            <Reconciliation selected={invoice.id} onSelect={selectInvoice} />
          </Panel>
        </div>

        <Activity invoice={invoice} />
      </div>
      <figcaption className="sr-only">
        An interactive illustration of the Immonetz and Stäy finance workflow with fictional
        sample records: invoices are ingested, their fields extracted, bank transactions
        synced, and payments reconciled against invoices.
      </figcaption>
    </figure>
  )
}

function GridPaper() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 opacity-70"
      style={{
        backgroundImage:
          'linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 85%)',
      }}
    />
  )
}

function TitleBar() {
  return (
    <div className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
      <span aria-hidden className="flex gap-1.5">
        <span className="size-[9px] rounded-full bg-line-strong" />
        <span className="size-[9px] rounded-full bg-line-strong" />
        <span className="size-[9px] rounded-full bg-line-strong" />
      </span>
      <span className="font-mono text-[13px] text-ink">immonetz.stay</span>
      <span className="ml-auto hidden items-center gap-2 sm:flex">
        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">
          Tenant
        </span>
        <span className="rounded-[3px] border border-line px-2 py-0.5 font-mono text-[12px] text-ink">
          Haus Bergsicht
        </span>
      </span>
      <span className="ml-auto flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-accent sm:ml-3">
        <span aria-hidden className="size-1.5 rounded-full bg-accent" />
        Healthy
      </span>
    </div>
  )
}

const stageIcons: Record<StageId, ReactNode> = {
  ingest: (
    <path d="M5 2.5h5.5L14 6v11.5H5zM10.5 2.5V6H14M7.5 10h4M7.5 13h4" />
  ),
  extract: (
    <path d="M9 3.5l1.4 3.6 3.6 1.4-3.6 1.4L9 13.5l-1.4-3.6L4 8.5l3.6-1.4zM14.5 12.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" />
  ),
  sync: <path d="M3 8h14M10 3.5 3 8M10 3.5 17 8M5 8v6M8.5 8v6M11.5 8v6M15 8v6M3 16.5h14" />,
  reconcile: <path d="M4 10.5l3.5 3.5L16 5.5" />,
}

function StageIcon({ id }: { id: StageId }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {stageIcons[id]}
    </svg>
  )
}

function StageRail({
  active,
  shownOnMobile,
  onSelect,
  onPreview,
}: {
  active: StageId | null
  shownOnMobile: StageId
  onSelect: (id: StageId) => void
  onPreview: (id: StageId | null) => void
}) {
  return (
    <div
      role="group"
      aria-label="Workflow stages"
      className="grid grid-cols-2 border-b border-line max-lg:divide-line lg:grid-cols-4"
      onMouseLeave={() => onPreview(null)}
    >
      {stages.map((stage, index) => {
        const isActive = active === stage.id
        const isShownOnMobile = shownOnMobile === stage.id
        return (
          <button
            key={stage.id}
            type="button"
            aria-pressed={isActive}
            aria-current={isShownOnMobile ? 'step' : undefined}
            onClick={() => onSelect(stage.id)}
            onMouseEnter={() => onPreview(stage.id)}
            onFocus={() => onPreview(stage.id)}
            onBlur={() => onPreview(null)}
            className={`group relative flex min-h-11 items-start gap-2.5 px-4 py-3 text-left transition-colors duration-150 focus-visible:-outline-offset-2 sm:px-6 sm:py-4 max-lg:[&:nth-child(-n+2)]:border-b max-lg:[&:nth-child(-n+2)]:border-line max-lg:odd:border-r max-lg:odd:border-line ${
              isActive ? 'bg-accent/[0.07]' : 'hover:bg-paper'
            } ${isShownOnMobile ? 'max-lg:bg-accent/[0.07]' : ''}`}
          >
            <span
              className={`mt-[3px] grid size-7 shrink-0 place-items-center rounded-[4px] border transition-colors duration-150 ${
                isActive
                  ? 'border-accent/40 bg-white text-accent'
                  : 'border-line text-ink-muted group-hover:text-ink'
              } ${isShownOnMobile ? 'max-lg:border-accent/40 max-lg:bg-white max-lg:text-accent' : ''}`}
            >
              <StageIcon id={stage.id} />
            </span>
            <span className="min-w-0">
              <span
                className={`block font-mono text-[13px] ${isActive ? 'text-accent' : 'text-ink'} ${
                  isShownOnMobile ? 'max-lg:text-accent' : ''
                }`}
              >
                {stage.command}
              </span>
              <span className="mt-0.5 block text-[12px] leading-snug text-ink-subtle">
                {stage.summary}
              </span>
            </span>
            {index < stages.length - 1 ? (
              // The arrow between stages stays visible without motion: the order is the point.
              <span
                aria-hidden
                className="absolute right-0 top-1/2 z-10 hidden translate-x-1/2 -translate-y-1/2 bg-white px-0.5 font-mono text-[12px] text-ink-subtle lg:block"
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
  stage,
  position,
  title,
  count,
  hiddenOnMobile,
  dimmed,
  previewed,
  children,
}: {
  stage: StageId
  /** Column order, which decides the dividers: two columns on a laptop, four on a desktop. */
  position: number
  title: string
  count: ReactNode
  hiddenOnMobile: boolean
  dimmed: boolean
  previewed: boolean
  children: ReactNode
}) {
  const headingId = useId()
  return (
    <section
      aria-labelledby={headingId}
      data-stage={stage}
      className={`flex min-w-0 flex-col border-line transition-opacity duration-200 ${
        position % 2 === 1 ? 'lg:border-l' : ''
      } ${position < 2 ? 'lg:border-b xl:border-b-0' : ''} ${position > 0 ? 'xl:border-l' : ''} ${
        hiddenOnMobile ? 'max-lg:hidden' : ''
      } ${dimmed ? 'lg:opacity-45 lg:hover:opacity-100 lg:focus-within:opacity-100' : ''}`}
    >
      <header
        className={`flex items-center justify-between gap-2 border-b border-line px-4 py-2.5 transition-colors duration-150 sm:px-5 ${
          previewed ? 'bg-accent/[0.05]' : ''
        }`}
      >
        <h3
          id={headingId}
          className="font-mono text-[11px] font-normal uppercase tracking-[0.07em] text-ink-muted"
        >
          {title}
        </h3>
        <span className="font-mono text-[11px] tabular-nums text-ink-subtle">{count}</span>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </section>
  )
}

function rowClass(selected: boolean) {
  return `relative flex w-full min-h-11 items-center gap-3 px-4 py-2.5 text-left transition-colors duration-150 focus-visible:-outline-offset-2 sm:px-5 ${
    selected
      ? 'bg-accent/[0.07] before:absolute before:inset-y-0 before:left-0 before:w-[2px] before:bg-accent'
      : 'hover:bg-paper'
  }`
}

function InvoiceList({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  return (
    <ul className="py-1">
      {invoices.map((invoice) => {
        const isSelected = invoice.id === selected
        return (
          <li key={invoice.id}>
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(invoice.id)}
              className={rowClass(isSelected)}
            >
              <svg
                viewBox="0 0 16 16"
                aria-hidden
                className={`size-3.5 shrink-0 ${isSelected ? 'text-accent' : 'text-ink-subtle'}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
              >
                <path d="M4 1.5h5.5L12.5 4.5v10h-8.5zM9.5 1.5v3h3" />
              </svg>
              <span className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-ink">
                {invoice.file}
              </span>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink-subtle">
                {invoice.received}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function IngestDetail({ invoice }: { invoice: Invoice }) {
  return (
    <div className="mt-auto border-t border-line bg-paper/60 px-4 py-3 text-[12px] sm:px-5">
      <dl className="grid grid-cols-[5.5rem_1fr] gap-x-2 gap-y-1">
        <dt className="text-ink-subtle">Source</dt>
        <dd className="font-mono text-[11.5px] text-ink">
          {invoice.source} · {invoice.size}
        </dd>
        <dt className="text-ink-subtle">SHA-256</dt>
        <dd className="font-mono text-[11.5px] text-ink">{invoice.hash}…</dd>
        <dt className="text-ink-subtle">Resends</dt>
        <dd className={invoice.duplicatesSkipped ? 'text-accent' : 'text-ink-muted'}>
          {invoice.duplicatesSkipped
            ? `${invoice.duplicatesSkipped} duplicate skipped by hash`
            : 'None'}
        </dd>
      </dl>
    </div>
  )
}

function Extraction({ invoice }: { invoice: Invoice }) {
  const [hovered, setHovered] = useState<FieldKey | null>(null)
  const fields = fieldKeys.map((key) => ({ key, field: invoice[key] }))
  const flagged = fields.filter(({ field }) => field.confidence < CONFIDENCE_FLOOR)
  const lowest = Math.min(...fields.map(({ field }) => field.confidence))

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-3.5 sm:px-5">
      <p className="flex items-center gap-2 font-mono text-[11px] text-ink-subtle">
        <span className="text-accent">✓ parsed</span>
        <span aria-hidden>·</span>
        {flagged.length ? (
          <span className={REVIEW}>
            {flagged.length} field below {CONFIDENCE_FLOOR.toFixed(2)}
          </span>
        ) : (
          <span className="text-accent">✓ all fields trusted</span>
        )}
      </p>

      <dl className="space-y-1.5" onMouseLeave={() => setHovered(null)}>
        {fields.map(({ key, field }) => (
          <FieldRow key={key} field={field} onHover={() => setHovered(key)} active={hovered === key} />
        ))}
      </dl>

      <div>
        <div className="flex items-baseline justify-between font-mono text-[11px] text-ink-subtle">
          <span>Lowest confidence</span>
          <span className={`tabular-nums ${lowest < CONFIDENCE_FLOOR ? REVIEW : 'text-ink'}`}>
            {Math.round(lowest * 100)}%
          </span>
        </div>
        <div className="relative mt-1.5 h-1 rounded-full bg-surface-strong">
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${
              lowest < CONFIDENCE_FLOOR ? 'bg-[#c49a4c]' : 'bg-accent/70'
            }`}
            style={{ width: `${lowest * 100}%` }}
          />
          {/* Where "trusted" begins, so the bar answers a question rather than decorating. */}
          <span
            aria-hidden
            className="absolute -top-1 h-3 w-px bg-ink-subtle"
            style={{ left: `${CONFIDENCE_FLOOR * 100}%` }}
          />
        </div>
      </div>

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
      <dd className={`truncate text-[13px] font-medium ${low ? REVIEW : 'text-ink'}`}>{field.value}</dd>
      <dd
        className={`font-mono text-[11px] tabular-nums ${low ? REVIEW : 'text-ink-subtle'}`}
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
      highlight === key ? 'bg-accent/15 outline outline-1 outline-accent/50' : ''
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

function TransactionList({
  selected,
  linkedInvoice,
  onSelect,
}: {
  selected: string | null
  linkedInvoice: string
  onSelect: (id: string) => void
}) {
  return (
    <ul className="py-1">
      {transactions.map((tx) => {
        const isSelected = tx.id === selected
        const isLinked = tx.invoiceId === linkedInvoice
        return (
          <li key={tx.id}>
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(tx.id)}
              className={rowClass(isSelected)}
            >
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-[11px] tabular-nums text-ink-subtle">{tx.booked}</span>
                  <span
                    className={`font-mono text-[12.5px] tabular-nums ${
                      tx.amount.startsWith('+') ? 'text-accent' : 'text-ink'
                    }`}
                  >
                    {tx.amount}
                  </span>
                </span>
                <span className="mt-0.5 flex items-center justify-between gap-3">
                  <span className="truncate text-[12px] text-ink-muted">{tx.counterparty}</span>
                  {isLinked ? (
                    <span className="shrink-0 font-mono text-[10px] text-accent">↔ invoice</span>
                  ) : null}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function TransactionDetail({ transaction }: { transaction: Transaction | null }) {
  const invoice = transaction?.invoiceId ? byInvoice.get(transaction.invoiceId) : null
  return (
    <div className="mt-auto border-t border-line bg-paper/60 px-4 py-3 text-[12px] sm:px-5">
      {transaction ? (
        <dl className="grid grid-cols-[5.5rem_1fr] gap-x-2 gap-y-1">
          <dt className="text-ink-subtle">Reference</dt>
          <dd className="truncate font-mono text-[11.5px] text-ink">{transaction.reference}</dd>
          <dt className="text-ink-subtle">Account</dt>
          <dd className="font-mono text-[11.5px] text-ink">{transaction.account}</dd>
          <dt className="text-ink-subtle">Invoice</dt>
          <dd className={invoice ? 'font-mono text-[11.5px] text-accent' : 'text-ink-muted'}>
            {invoice ? invoice.number.value : 'Rent received, not an invoice payment'}
          </dd>
        </dl>
      ) : (
        <p className="text-ink-muted">No payment for this invoice has arrived yet.</p>
      )}
    </div>
  )
}

const stateTone: Record<MatchState, string> = {
  matched: 'text-accent',
  review: REVIEW,
  unmatched: 'text-ink-subtle',
}

function StateMark({ state }: { state: MatchState }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className={`size-4 shrink-0 ${stateTone[state]}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    >
      <circle cx="8" cy="8" r="6.5" strokeDasharray={state === 'unmatched' ? '2 2.2' : undefined} />
      {state === 'matched' ? <path d="m5.2 8.2 1.9 1.9 3.8-4" /> : null}
      {state === 'review' ? <path d="M5.5 8h.01M8 8h.01M10.5 8h.01" strokeWidth="1.8" /> : null}
    </svg>
  )
}

function Reconciliation({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const invoice = byInvoice.get(selected)!
  return (
    <>
      <ul className="py-1">
        {invoices.map((item) => {
          const isSelected = item.id === selected
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(item.id)}
                className={rowClass(isSelected)}
              >
                <StateMark state={item.state} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[12px] text-ink">{item.number.value}</span>
                    <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                      {item.total.value.replace('CHF ', '')}
                    </span>
                  </span>
                  <span className={`mt-0.5 block text-[12px] ${stateTone[item.state]}`}>
                    {stateCopy[item.state].label}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <div className="mt-auto border-t border-line bg-paper/60 px-4 py-3 sm:px-5">
        <p className="text-[12px] leading-snug text-ink-muted">
          <span className={`font-medium ${stateTone[invoice.state]}`}>
            {stateCopy[invoice.state].label}.
          </span>{' '}
          {stateCopy[invoice.state].meaning}
        </p>
        <ul className="mt-2 space-y-0.5 font-mono text-[11px]">
          {invoice.checks.map((check) => (
            <li key={check.label} className="flex gap-2">
              <span
                aria-hidden
                className={check.pass === true ? 'text-accent' : check.pass === false ? REVIEW : 'text-ink-subtle'}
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
      </div>
    </>
  )
}

function Activity({ invoice }: { invoice: Invoice }) {
  const transaction = invoice.transactionId ? byTransaction.get(invoice.transactionId) : null
  const lowest = Math.min(...fieldKeys.map((key) => invoice[key].confidence))
  const events: Array<{ name: string; note: string; done: boolean; tone?: string }> = [
    { name: 'invoice.received', note: invoice.file, done: true },
    {
      name: lowest < CONFIDENCE_FLOOR ? 'extract.flagged' : 'extract.completed',
      note: `${Math.round(lowest * 100)}% lowest`,
      done: true,
      tone: lowest < CONFIDENCE_FLOOR ? REVIEW : undefined,
    },
    {
      name: transaction ? 'bank.payment' : 'bank.waiting',
      note: transaction ? `${transaction.booked} ${transaction.amount}` : 'nothing yet',
      done: Boolean(transaction),
    },
    {
      name: `reconcile.${invoice.state}`,
      note: invoice.number.value,
      done: invoice.state === 'matched',
      tone: stateTone[invoice.state],
    },
  ]

  return (
    <div className="border-t border-line px-4 py-4 sm:px-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted">
        Trace · {invoice.number.value}
      </p>
      <ol className="mt-3 grid gap-x-4 gap-y-3 min-[26rem]:grid-cols-2 xl:grid-cols-4">
        {events.map((event) => (
          <li key={event.name} className="flex min-w-0 gap-2.5">
            <span
              aria-hidden
              className={`mt-[5px] size-2 shrink-0 rounded-full border ${
                event.done ? 'border-accent bg-accent' : 'border-ink-subtle bg-white'
              }`}
            />
            <span className="min-w-0">
              <span className={`block truncate font-mono text-[12px] ${event.tone ?? 'text-ink'}`}>
                {event.name}
              </span>
              <span className="block truncate font-mono text-[11px] text-ink-subtle">{event.note}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
