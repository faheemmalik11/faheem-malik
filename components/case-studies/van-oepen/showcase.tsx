'use client'

import { useState, type ReactNode } from 'react'

import { DetailList, MarkIcon, Note, accentWash, toneText } from '../showcase/primitives'
import { Showcase } from '../showcase/showcase'
import type { Row, Selection, ShowcaseConfig } from '../showcase/types'
import {
  DISCOUNT_CENTS,
  DISCOUNT_REASON,
  VAT_PERCENT,
  initialTerms,
  invoicesFor,
  money,
  sales,
  type Invoice,
  type Sale,
  type Step,
  type Terms,
} from './data'

const steps: Step[] = ['ready', 'approved', 'invoiced', 'sent']
const reached = (current: Step, step: Step) => steps.indexOf(current) >= steps.indexOf(step)

const saleOf = (selection: Selection) => sales.find((sale) => sale.id === selection.thread) ?? sales[0]

function stateOf(sale: Sale, terms: Terms) {
  if (sale.priceCents === null) return { label: 'Information missing', tone: 'warning', mark: 'review' } as const
  if (terms.step === 'sent') return { label: 'Sent to Lexware', tone: 'positive', mark: 'done' } as const
  if (terms.step === 'invoiced') return { label: 'Invoices created', tone: 'accent', mark: 'running' } as const
  if (terms.step === 'approved') return { label: 'Approved', tone: 'accent', mark: 'running' } as const
  return { label: 'Ready for approval', tone: 'muted', mark: 'open' } as const
}

type Update = (selection: Selection, change: Partial<Terms>) => void

function buildConfig(all: Record<string, Terms>, update: Update): ShowcaseConfig {
  const rows: Row[] = sales.map((sale) => {
    const state = stateOf(sale, all[sale.id])
    return {
      id: sale.id,
      thread: sale.id,
      title: sale.address,
      subtitle: sale.city,
      meta: sale.priceCents === null ? 'no price' : money(sale.priceCents).replace(',00', ''),
      metaTone: sale.priceCents === null ? 'warning' : 'ink',
      mark: state.mark,
    }
  })

  return {
    description:
      'An interactive illustration of commission billing with fictional sample records: a sale arrives from Propstack, fixed rules calculate the commission for buyer and seller, a person approves it, accounting checks the invoices and they are sent to Lexware Office.',
    window: {
      title: 'van.oepen',
      context: { label: 'Company', value: 'Sonnenhang Immobilien GmbH' },
      status: { label: 'Synced', tone: 'positive' },
    },
    theme: { accent: 'light-dark(#7d5f24, #d0a95f)' },
    intro:
      'A property is sold, the commission is worked out, and two checks happen before accounting sees it. Choose a sale, then change who pays.',
    stages: [
      {
        id: 'sync',
        command: 'sale.sync',
        summary: 'Sold in Propstack',
        detail:
          'A property marked as sold in Propstack opens a deal with its price and dates. Sales with details missing are listed until someone fills them in.',
        icon: 'link',
      },
      {
        id: 'calculate',
        command: 'commission.calc',
        summary: 'Fixed rules, no AI',
        detail:
          'Each side is worked out from the purchase price. Shares must add up to 100%, and a discount comes off that customer’s gross amount.',
        icon: 'chart',
      },
      {
        id: 'approve',
        command: 'deal.approve',
        summary: 'A person signs off',
        detail: 'No invoice exists until a person approves the sale. Changing the figures means approving it again.',
        icon: 'check',
      },
      {
        id: 'book',
        command: 'lexware.send',
        summary: 'Checked, then sent',
        detail: 'Accounting checks each commission invoice before it goes to Lexware Office.',
        icon: 'upload',
      },
    ],
    initialFocus: 'sale-1',
    panels: [
      {
        stage: 'sync',
        title: 'Sales',
        rows,
        detail: (selection) => {
          const sale = saleOf(selection)
          return sale.priceCents === null ? (
            <Note lead="Realised price missing." tone="warning">
              It is filled in Propstack, and the deal can then be approved.
            </Note>
          ) : (
            <DetailList
              items={[
                { label: 'Notary', value: sale.notary },
                { label: 'Price', value: money(sale.priceCents) },
                { label: 'Rate', value: `${sale.ratePercent} % per side + VAT` },
              ]}
            />
          )
        },
      },
      {
        stage: 'calculate',
        title: 'Commission',
        tag: `VAT ${VAT_PERCENT} %`,
        count: '',
        view: (selection) => {
          const sale = saleOf(selection)
          return <Calculation sale={sale} terms={all[sale.id]} change={(next) => update(selection, next)} />
        },
      },
      {
        stage: 'approve',
        title: 'Approval',
        count: '',
        view: (selection) => {
          const sale = saleOf(selection)
          return <Approval sale={sale} terms={all[sale.id]} change={(next) => update(selection, next)} />
        },
      },
      {
        stage: 'book',
        title: 'Invoices',
        count: '',
        view: (selection) => {
          const sale = saleOf(selection)
          return <Invoices sale={sale} terms={all[sale.id]} change={(next) => update(selection, next)} />
        },
      },
    ],
    trace: (selection) => {
      const sale = saleOf(selection)
      const terms = all[sale.id]
      const priced = sale.priceCents !== null
      const count = invoicesFor(sale, terms).length
      return {
        title: `Trace · ${sale.address}`,
        events: [
          {
            name: priced ? 'sale.synced' : 'sale.incomplete',
            note: priced ? `notary ${sale.notary}` : 'price missing',
            done: priced,
            tone: priced ? undefined : 'warning',
          },
          {
            name: 'deal.approved',
            note: reached(terms.step, 'approved') && priced ? 'by a person' : 'waiting',
            done: priced && reached(terms.step, 'approved'),
          },
          {
            name: 'invoices.created',
            note: reached(terms.step, 'invoiced') && priced ? `${count} invoices` : 'none yet',
            done: priced && reached(terms.step, 'invoiced'),
          },
          {
            name: 'lexware.sent',
            note: terms.step === 'sent' && priced ? 'after accounting check' : 'not sent',
            done: priced && terms.step === 'sent',
          },
        ],
      }
    },
  }
}

type PanelProps = { sale: Sale; terms: Terms; change: (next: Partial<Terms>) => void }

// The card on the homepage opens the case study on double-click; two quick clicks on a
// control must not count as that.
function Controls({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-1.5" onDoubleClick={(event) => event.stopPropagation()}>
      {children}
    </div>
  )
}

function Toggle({
  pressed,
  disabled,
  onClick,
  children,
}: {
  pressed: boolean
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-9 rounded-[3px] border px-2.5 text-caption transition-colors duration-150 disabled:opacity-60 ${
        pressed ? `border-(--sc-accent)/50 text-(--sc-accent) ${accentWash}` : 'border-line text-ink-muted enabled:hover:bg-paper'
      }`}
    >
      {children}
    </button>
  )
}

function Calculation({ sale, terms, change }: PanelProps) {
  const locked = reached(terms.step, 'invoiced')
  const invoices = invoicesFor(sale, terms)
  // Editing an approved sale clears its approval.
  const edit = (next: Partial<Terms>) => change({ ...next, step: 'ready' })
  const total = (key: 'netCents' | 'vatCents' | 'grossCents') => invoices.reduce((sum, item) => sum + item[key], 0)

  return (
    <div key={sale.id} className="swap flex flex-1 flex-col gap-3 px-4 py-3.5 @xl:px-5">
      <Controls>
        <Toggle pressed={terms.buyerPays} disabled={locked} onClick={() => edit({ buyerPays: !terms.buyerPays })}>
          Buyer pays
        </Toggle>
        <Toggle pressed={terms.sellerPays} disabled={locked} onClick={() => edit({ sellerPays: !terms.sellerPays })}>
          Seller pays
        </Toggle>
      </Controls>

      {terms.buyerPays && sale.buyers.length > 1 ? (
        <Controls>
          {([50, 60] as const).map((share) => (
            <Toggle key={share} pressed={terms.firstShare === share} disabled={locked} onClick={() => edit({ firstShare: share })}>
              Split {share}/{100 - share}
            </Toggle>
          ))}
        </Controls>
      ) : null}

      {terms.buyerPays ? (
        <Controls>
          <Toggle pressed={terms.discount} disabled={locked} onClick={() => edit({ discount: !terms.discount })}>
            {money(DISCOUNT_CENTS).replace(',00', '')} off: {DISCOUNT_REASON.toLowerCase()}
          </Toggle>
        </Controls>
      ) : null}

      {sale.priceCents === null ? (
        <Note>Nothing to calculate until the sale has a price.</Note>
      ) : invoices.length === 0 ? (
        <Note lead="Nobody pays." tone="warning">
          Choose at least one side.
        </Note>
      ) : (
        <dl className="mt-auto space-y-1 border-t border-line pt-3 font-mono text-caption tabular-nums" aria-live="polite">
          <div className="flex justify-between gap-3 text-ink-muted">
            <dt>Net</dt>
            <dd>{money(total('netCents'))}</dd>
          </div>
          <div className="flex justify-between gap-3 text-ink-muted">
            <dt>VAT</dt>
            <dd>{money(total('vatCents'))}</dd>
          </div>
          <div className="flex justify-between gap-3 text-ink">
            <dt>Gross</dt>
            <dd className="text-body font-medium">{money(total('grossCents'))}</dd>
          </div>
        </dl>
      )}
    </div>
  )
}

const progress: Array<{ step: Step; label: string }> = [
  { step: 'ready', label: 'Ready for approval' },
  { step: 'approved', label: 'Approved' },
  { step: 'invoiced', label: 'Invoices created' },
]

function ActionButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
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

function Approval({ sale, terms, change }: PanelProps) {
  const priced = sale.priceCents !== null
  const billable = invoicesFor(sale, terms).length > 0

  return (
    <div key={sale.id} className="swap flex flex-1 flex-col gap-4 px-4 py-3.5 @xl:px-5">
      <ol className="space-y-2.5">
        {progress.map(({ step, label }) => {
          const done = priced && billable && reached(terms.step, step)
          return (
            <li key={step} className="flex items-center gap-2.5 text-caption">
              <MarkIcon mark={done ? 'done' : 'open'} />
              <span className={done ? 'text-ink' : 'text-ink-muted'}>{label}</span>
            </li>
          )
        })}
      </ol>
      <div className="mt-auto">
        {!priced ? (
          <Note lead="Information missing." tone="warning">
            This sale cannot be approved yet.
          </Note>
        ) : !billable ? (
          <Note>There is nothing to approve.</Note>
        ) : terms.step === 'ready' ? (
          <ActionButton onClick={() => change({ step: 'approved' })}>Approve sale</ActionButton>
        ) : terms.step === 'approved' ? (
          <ActionButton onClick={() => change({ step: 'invoiced' })}>Create invoices</ActionButton>
        ) : (
          <Note>The figures are locked once invoices exist.</Note>
        )}
      </div>
    </div>
  )
}

function Invoices({ sale, terms, change }: PanelProps) {
  const invoices: Invoice[] = reached(terms.step, 'invoiced') ? invoicesFor(sale, terms) : []
  const sent = terms.step === 'sent'

  if (invoices.length === 0)
    return (
      <div className="px-4 py-3.5 @xl:px-5">
        <Note>Invoices appear here after the sale is approved and they are created.</Note>
      </div>
    )

  return (
    <div key={sale.id} className="swap flex flex-1 flex-col gap-3 px-4 py-3.5 @xl:px-5">
      <ul className="space-y-2.5">
        {invoices.map((invoice) => (
          <li key={invoice.payer} className="rounded-[3px] border border-line px-2.5 py-2">
            <span className="flex items-baseline justify-between gap-3 text-caption">
              <span className="truncate font-medium text-ink">{invoice.payer}</span>
              <span className="shrink-0 font-mono tabular-nums text-ink">{money(invoice.grossCents)}</span>
            </span>
            <span className="mt-0.5 flex justify-between gap-3 text-caption">
              <span className="text-ink-muted">{invoice.side}</span>
              <span className={toneText[sent ? 'positive' : 'warning']}>{sent ? '✓ Sent to Lexware' : 'Needs a check'}</span>
            </span>
          </li>
        ))}
      </ul>
      {sent ? null : (
        <div className="mt-auto">
          <ActionButton onClick={() => change({ step: 'sent' })}>Mark as checked and send</ActionButton>
        </div>
      )}
    </div>
  )
}

export function VanOepenShowcase() {
  const [terms, setTerms] = useState(initialTerms)

  const update: Update = (selection, change) => {
    const { id } = saleOf(selection)
    // Selecting stops the autoplay, so the window never moves off a sale being worked on.
    selection.select(id)
    setTerms((current) => ({ ...current, [id]: { ...current[id], ...change } }))
  }

  return <Showcase config={buildConfig(terms, update)} />
}
