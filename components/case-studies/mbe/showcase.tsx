'use client'

import { Bars, Checks, DetailList, Meter, Note, Stats } from '../showcase/primitives'
import { Showcase } from '../showcase/showcase'
import type { Row, Selection, ShowcaseConfig, Tone } from '../showcase/types'
import {
  campaign,
  customers,
  deals,
  recipients,
  sales,
  salespeople,
  tenant,
  workflow,
  type MatchState,
} from './data'

const customerById = new Map(customers.map((customer) => [customer.id, customer]))
const personById = new Map(salespeople.map((person) => [person.id, person]))

const customerOf = (selection: Selection) => customerById.get(selection.thread) ?? customers[0]
const personOf = (selection: Selection) => personById.get(customerOf(selection).salesperson) ?? salespeople[0]
const dealOf = (selection: Selection) => deals.find((deal) => deal.customer === selection.thread) ?? null
const saleOf = (selection: Selection) => sales.find((sale) => sale.customer === selection.thread) ?? null
const recipientOf = (selection: Selection) => recipients.find((item) => item.customer === selection.thread) ?? null

const matchTone: Record<MatchState, Tone> = { matched: 'positive', review: 'warning' }

const stars = (count: number) => '★'.repeat(count) + '☆'.repeat(5 - count)

const dealRows: Row[] = deals.map((deal) => ({
  id: deal.id,
  thread: deal.customer,
  title: deal.subject,
  meta: deal.value,
  icon: 'file',
  status: deal.reminder
    ? { label: `${customerById.get(deal.customer)!.company} · follow up today`, tone: 'warning' }
    : { label: `${customerById.get(deal.customer)!.company} · followed up (${deal.followUps})`, tone: 'muted' },
}))

const saleRows: Row[] = sales.map((sale) => ({
  id: sale.id,
  thread: sale.customer,
  title: sale.id.replace('sale-', 'Sale '),
  meta: sale.value,
  mark: sale.state === 'matched' ? 'done' : 'review',
  status:
    sale.state === 'matched'
      ? { label: `Matched to quote ${sale.matchedQuote}`, tone: 'positive' }
      : { label: `${sale.candidates.length} quotes to choose from`, tone: 'warning' },
  linkLabel: 'deal',
}))

const recipientRows: Row[] = recipients.map((recipient) => {
  const customer = customerById.get(recipient.customer)!
  return {
    id: recipient.id,
    thread: recipient.customer,
    title: customer.company,
    meta: `Won ${recipient.lastWon}`,
    icon: 'mail',
    status: recipient.consent
      ? { label: `${recipient.product} · opted in`, tone: 'muted' }
      : { label: 'No consent, left out of the send', tone: 'warning' },
    linkLabel: 'customer',
  }
})

export const mbe: ShowcaseConfig = {
  description:
    'An interactive illustration of the MBE sales platform with fictional customers: active deals move from enquiry to quote, sales are matched to the quotes behind them, repeat-business campaigns run timed workflows, and team performance is credited to the right salesperson.',
  window: {
    title: 'mbe.sales',
    context: tenant,
    status: { label: 'Mailbox synced', tone: 'positive' },
  },
  theme: { accent: '#6a2fd8' },
  intro:
    'One customer, from first enquiry to repeat order. Choose a stage, a deal, a sale or a recipient and follow it through the platform.',
  stages: [
    {
      id: 'deals',
      command: 'deals.pipeline',
      summary: 'Enquiry to quote',
      icon: 'file',
      detail:
        'Enquiries arrive from a shared Office 365 mailbox and become deals with a value, a confidence rating and a follow-up reminder. Every query is scoped to the tenant.',
    },
    {
      id: 'match',
      command: 'sales.match',
      summary: 'Sales ↔ quotes',
      icon: 'link',
      detail:
        'Each sale is matched to the quote that produced it, so a win is credited to the right salesperson, product and division. A person confirms the match, or skips it.',
    },
    {
      id: 'repeat',
      command: 'campaign.workflow',
      summary: 'Segments and automation',
      icon: 'mail',
      detail:
        'A saved query segments past customers by product, sale type and value. The campaign attaches a workflow of timed steps, and the GDPR setting decides who may be contacted.',
    },
    {
      id: 'performance',
      command: 'team.performance',
      summary: 'Won value and pipeline',
      icon: 'chart',
      detail:
        'Won quotes, pipeline and average order value by salesperson, product and division, from today up to the year. The figures come from the matched sales, not from estimates.',
    },
  ],
  initialFocus: 'd-4102',
  panels: [
    {
      stage: 'deals',
      title: 'Active deals',
      rows: dealRows,
      detail: (selection) => {
        const deal = dealOf(selection)
        const customer = customerOf(selection)
        if (!deal) return <Note>No active deal for {customer.company}.</Note>
        return (
          <DetailList
            items={[
              { label: 'Customer', value: customer.company, mono: false },
              { label: 'Type', value: `${deal.type} · ${customer.division}`, mono: false },
              { label: 'Quoted', value: `${deal.quoted} · ${deal.value}` },
              { label: 'Last contact', value: `${deal.lastFollowUp} · ${deal.followUps} follow-ups` },
              { label: 'Confidence', value: stars(deal.confidence), tone: 'accent' },
            ]}
          />
        )
      },
    },
    {
      stage: 'match',
      title: 'Sales and quotes',
      rows: saleRows,
      detail: (selection) => {
        const sale = saleOf(selection)
        const customer = customerOf(selection)
        if (!sale) {
          return (
            <Note lead="No sale yet.">
              {customer.company} is still an open deal, so there is nothing to match.
            </Note>
          )
        }
        return (
          <>
            <p className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">
              {sale.value} · {sale.date}
            </p>
            {sale.candidates.map((candidate) => (
              <div key={candidate.quote} className="mb-2 last:mb-0">
                <p className="mb-0.5 font-mono text-[11.5px] text-ink">Quote {candidate.quote}</p>
                <Checks
                  items={[
                    { label: 'Same customer', pass: candidate.customerMatch },
                    { label: `Value ${candidate.value}`, pass: candidate.valueMatch },
                    { label: 'Same salesperson', pass: candidate.salespersonMatch },
                  ]}
                />
              </div>
            ))}
            <div className="mt-2">
              <Note lead={sale.state === 'matched' ? 'Matched.' : 'Needs a decision.'} tone={matchTone[sale.state]}>
                {sale.state === 'matched'
                  ? 'The win is credited to the quote’s salesperson.'
                  : 'Two quotes are close. Match one, or skip the sale.'}
              </Note>
            </div>
          </>
        )
      },
    },
    {
      stage: 'repeat',
      title: 'Repeat business',
      tag: 'Campaign',
      count: campaign.name,
      rows: recipientRows,
      view: () => (
        <div className="border-b border-line px-4 py-3 @xl:px-5">
          <DetailList items={campaign.query.map((item) => ({ ...item, mono: false }))} />
        </div>
      ),
      detail: (selection) => {
        const recipient = recipientOf(selection)
        const customer = customerOf(selection)
        if (!recipient) return <Note>{customer.company} is not in this campaign.</Note>
        if (!recipient.consent) {
          return (
            <Note lead="Excluded." tone="warning">
              No valid consent is on file, so the workflow never starts for {customer.company}.
            </Note>
          )
        }
        return (
          <Checks
            items={workflow.map((step, index) => ({
              label: `Day ${step.day} · ${step.name} · ${step.how}`,
              pass: index < recipient.stepsDone ? true : null,
            }))}
          />
        )
      },
    },
    {
      stage: 'performance',
      title: 'Team performance',
      count: 'this month',
      view: (selection) => <PerformanceView selection={selection} />,
    },
  ],
  trace: (selection) => {
    const customer = customerOf(selection)
    const person = personOf(selection)
    const deal = dealOf(selection)
    const sale = saleOf(selection)
    const recipient = recipientOf(selection)
    return {
      title: `Trace · ${customer.company}`,
      events: [
        { name: deal ? 'deal.active' : 'deal.none', note: deal?.subject ?? 'no open deal', done: Boolean(deal) },
        {
          name: sale ? `quote.${sale.state}` : 'quote.waiting',
          note: sale?.matchedQuote ? `quote ${sale.matchedQuote}` : sale ? 'needs a decision' : 'no sale yet',
          done: sale?.state === 'matched',
          tone: sale ? matchTone[sale.state] : undefined,
        },
        {
          name: recipient ? (recipient.consent ? 'campaign.queued' : 'campaign.excluded') : 'campaign.none',
          note: recipient ? (recipient.consent ? campaign.name : 'no consent') : 'not targeted',
          done: Boolean(recipient?.consent),
          tone: recipient && !recipient.consent ? 'warning' : undefined,
        },
        {
          name: sale?.state === 'matched' ? 'win.credited' : 'win.pending',
          note: sale?.state === 'matched' ? person.name : 'waiting for a match',
          done: sale?.state === 'matched',
        },
      ],
    }
  },
}

function PerformanceView({ selection }: { selection: Selection }) {
  const person = personOf(selection)
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-3.5 @xl:px-5">
      <p className="text-[13px] font-medium text-ink">
        {person.name} <span className="font-normal text-ink-subtle">· credited for this customer</span>
      </p>
      <Stats
        items={[
          { label: 'Won', value: person.wonValue, tone: person.wonCount ? 'accent' : 'muted' },
          { label: 'Quotes won', value: String(person.wonCount) },
          { label: 'Avg order', value: person.averageOrder },
        ]}
      />
      <Bars
        values={person.weeklyWon}
        labels={person.weeklyWon.map((_, i) => `W${i + 1}`)}
        caption={`Quotes won per week by ${person.name}, last eight weeks`}
      />
      <div className="mt-auto space-y-2.5">
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">Pipeline by salesperson</p>
        {salespeople.map((item) => (
          <Meter
            key={item.id}
            label={item.id === person.id ? `${item.name} ←` : item.name}
            value={item.pipelineShare}
            display={`${item.pipelineValue} (${item.pipelineCount})`}
          />
        ))}
      </div>
    </div>
  )
}

export function MbeShowcase() {
  return <Showcase config={mbe} />
}
