'use client'

import { useReducer, type CSSProperties, type ReactNode } from 'react'

import { Icon, type IconName } from '../showcase/icons'
import { Checks, toneFill, toneText } from '../showcase/primitives'
import { windowTokens, windowBody } from '../showcase/showcase'
import {
  campaign,
  initialDeals,
  lanes,
  salespeople,
  seedLog,
  tenant,
  workflow,
  type Deal,
  type Lane,
} from './data'

type LogEntry = { at: string; text: string }
type State = { deals: Deal[]; selected: string; filter: string | null; log: LogEntry[]; clock: number }
type Action =
  | { type: 'select'; id: string }
  | { type: 'filter'; person: string | null }
  | { type: 'advance' }
  | { type: 'reset' }

const laneOrder: Lane[] = ['enquiry', 'quoted', 'won', 'followup']
const laneIndex = (lane: Lane) => laneOrder.indexOf(lane)
const nextLane = (lane: Lane): Lane | null => laneOrder[laneIndex(lane) + 1] ?? null
const laneLabel = (lane: Lane) => lanes.find((item) => item.id === lane)!.label

const personName = (id: string) => salespeople.find((person) => person.id === id)!.name
const money = (value: number) => `£${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
const short = (value: number) => (value >= 1000 ? `£${(value / 1000).toFixed(1)}k` : `£${value}`)
const clockText = (clock: number) => `14:${String(10 + clock).padStart(2, '0')}`

const isWon = (deal: Deal) => laneIndex(deal.lane) >= laneIndex('won')

function segmentOf(deal: Deal) {
  if (!deal.consent) return { member: false, reason: 'No consent on file' }
  if (!campaign.products.includes(deal.product)) return { member: false, reason: 'Product is not in the query' }
  if (deal.value < campaign.min || deal.value > campaign.max) return { member: false, reason: 'Outside the value range' }
  return { member: true, reason: 'Matches the query' }
}

const band = (value: number) => (value < 1000 ? 'Under £1k' : value <= 3000 ? '£1k to £3k' : 'Over £3k')

function stepsDone(deal: Deal) {
  if (!segmentOf(deal).member) return 0
  return deal.lane === 'won' ? 1 : deal.lane === 'followup' ? 2 : 0
}

function totals(deals: Deal[]) {
  return salespeople
    .map((person) => {
      const wins = deals.filter((deal) => deal.salesperson === person.id && isWon(deal))
      return {
        person,
        won: person.baseWon + wins.reduce((sum, deal) => sum + deal.value, 0),
        count: person.baseCount + wins.length,
      }
    })
    .sort((a, b) => b.won - a.won)
}

function eventsFor(deal: Deal, to: Lane): string[] {
  const person = personName(deal.salesperson)
  if (to === 'quoted') return [`quote.sent · ${deal.quote} · ${deal.customer}`]
  if (to === 'won') {
    return [
      `sale.matched · quote ${deal.quote} ↔ sale ${deal.sale}`,
      `win.credited · ${person} +${money(deal.value)}`,
      segmentOf(deal).member
        ? `campaign.enrolled · ${deal.customer}`
        : `campaign.skipped · ${segmentOf(deal).reason.toLowerCase()}`,
    ]
  }
  return segmentOf(deal).member ? [`workflow.step · ${workflow[1].name} assigned to ${person}`] : ['workflow.skipped · not enrolled']
}

const initialState: State = { deals: initialDeals, selected: 'd-harlow', filter: null, log: seedLog, clock: 0 }

function reduce(state: State, action: Action): State {
  switch (action.type) {
    case 'select':
      return { ...state, selected: action.id }
    case 'filter':
      return { ...state, filter: action.person }
    case 'reset':
      return initialState
    case 'advance': {
      const deal = state.deals.find((item) => item.id === state.selected)
      const to = deal ? nextLane(deal.lane) : null
      if (!deal || !to) return state
      const clock = state.clock + 1
      const added = eventsFor(deal, to).map((text) => ({ at: clockText(clock), text }))
      return {
        ...state,
        clock,
        deals: state.deals.map((item) => (item.id === deal.id ? { ...item, lane: to } : item)),
        log: [...added.reverse(), ...state.log].slice(0, 4),
      }
    }
  }
}

function Initials({ id }: { id: string }) {
  const name = personName(id)
  return (
    <span
      aria-hidden
      className="grid size-5 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--sc-accent)_12%,var(--color-window))] font-mono text-caption text-(--sc-accent)"
    >
      {name[0]}
    </span>
  )
}

function DealCard({ deal, selected, dimmed, onSelect }: { deal: Deal; selected: boolean; dimmed: boolean; onSelect: () => void }) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className={`block min-h-11 w-full rounded-[4px] border bg-window px-3 py-2.5 text-left transition-[border-color,box-shadow,opacity] duration-150 focus-visible:outline-offset-2 ${
          selected
            ? 'border-(--sc-accent) shadow-[0_0_0_3px_color-mix(in_oklab,var(--sc-accent)_14%,transparent)]'
            : 'border-line hover:border-line-strong'
        } ${dimmed ? 'opacity-70' : ''}`}
      >
        <span className="block truncate text-caption font-medium text-ink">{deal.customer}</span>
        <span className="mt-0.5 block truncate text-caption text-ink-muted">{deal.subject}</span>
        <span className="mt-2 flex items-center justify-between gap-2">
          <span className="font-mono text-caption tabular-nums text-ink">{money(deal.value)}</span>
          <span className="flex items-center gap-1.5 text-caption text-ink-muted">
            <Initials id={deal.salesperson} />
            {personName(deal.salesperson)}
          </span>
        </span>
      </button>
    </li>
  )
}

function Node({
  index,
  command,
  icon,
  active,
  last,
  children,
}: {
  index: number
  command: string
  icon: IconName
  active: boolean
  last: boolean
  children: ReactNode
}) {
  return (
    <li className="relative">
      <div
        className={`h-full rounded-md border px-3.5 py-3 transition-colors duration-200 ${
          active ? 'border-(--sc-accent)/50 bg-[color-mix(in_oklab,var(--sc-accent)_5%,var(--color-window))]' : 'border-dashed border-line-strong bg-window'
        }`}
      >
        <p className={`flex items-center gap-2 font-mono text-caption ${active ? 'text-(--sc-accent)' : 'text-ink-muted'}`}>
          <Icon name={icon} className="size-3.5" />
          <span className="tabular-nums text-ink-muted">0{index}</span>
          {command}
        </p>
        <div className="mt-2.5 space-y-2 text-caption leading-snug text-ink-muted">{children}</div>
      </div>
      {last ? null : (
        <span
          aria-hidden
          className={`absolute z-10 @max-3xl:left-[26px] @max-3xl:-bottom-3 @max-3xl:h-3 @max-3xl:w-px @3xl:-right-[1.1rem] @3xl:top-[22px] @3xl:h-px @3xl:w-[1.1rem] ${
            active ? `${toneFill.accent} motion-safe:animate-pulse` : 'bg-line-strong'
          }`}
        />
      )}
    </li>
  )
}

function Chain({ deal, deals }: { deal: Deal; deals: Deal[] }) {
  const segment = segmentOf(deal)
  const done = stepsDone(deal)
  const ranking = totals(deals)
  const top = Math.max(...ranking.map((item) => item.won), 1)
  const quoted = laneIndex(deal.lane) >= laneIndex('quoted')

  return (
    <ol className="grid grid-cols-1 gap-3 px-4 py-4 @3xl:grid-cols-4 @3xl:gap-[1.1rem] @xl:px-6">
      <Node index={1} command="trigger.won" icon="link" active={isWon(deal)} last={false}>
        <p className="text-ink">Deal enters Won</p>
        <p>
          {isWon(deal)
            ? `Quote ${deal.quote} matched to sale ${deal.sale}.`
            : quoted
              ? `Quote ${deal.quote} sent. Waiting for the sale.`
              : 'No quote yet. It is drafted when the deal moves to Quoted.'}
        </p>
      </Node>

      <Node index={2} command="segment.match" icon="user" active={isWon(deal) && segment.member} last={false}>
        <ul className="flex flex-wrap gap-1">
          {[deal.product, deal.saleType, band(deal.value)].map((tag) => (
            <li key={tag} className="rounded-[3px] border border-line px-1.5 py-px font-mono text-caption text-ink">
              {tag}
            </li>
          ))}
        </ul>
        <p>
          <span className={`font-medium ${segment.member ? toneText.positive : toneText.warning}`}>
            {segment.member ? 'In the campaign.' : 'Left out.'}
          </span>{' '}
          {segment.reason}.
        </p>
        <p className="font-mono text-caption text-ink-muted">{campaign.name}</p>
      </Node>

      <Node index={3} command="workflow.run" icon="mail" active={done > 0} last={false}>
        {segment.member ? (
          <Checks
            items={workflow.map((step, i) => ({
              label: `Day ${step.day} · ${step.name} · ${step.how}`,
              pass: i < done ? true : null,
            }))}
          />
        ) : (
          <p>No steps run. {segment.reason}.</p>
        )}
      </Node>

      <Node index={4} command="team.credit" icon="chart" active={isWon(deal)} last>
        <ul className="space-y-1.5">
          {ranking.map((item) => {
            const mine = item.person.id === deal.salesperson
            return (
              <li key={item.person.id}>
                <span className="flex items-baseline justify-between font-mono text-caption">
                  <span className={mine ? 'text-(--sc-accent)' : 'text-ink-muted'}>
                    {item.person.name}
                    {mine ? ' ←' : ''}
                  </span>
                  <span className="tabular-nums text-ink">
                    {short(item.won)} ({item.count})
                  </span>
                </span>
                <span aria-hidden className="mt-1 block h-1 rounded-full bg-surface-strong">
                  <span
                    className={`block h-1 rounded-full transition-[width] duration-300 ${mine ? toneFill.accent : 'bg-ink-subtle/50'}`}
                    style={{ width: `${Math.max((item.won / top) * 100, 3)}%` }}
                  />
                </span>
              </li>
            )
          })}
        </ul>
      </Node>
    </ol>
  )
}

const button =
  'inline-flex min-h-9 items-center rounded-[3px] border px-3 font-mono text-caption transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50'

export function MbeShowcase() {
  const [state, dispatch] = useReducer(reduce, initialState)
  const deal = state.deals.find((item) => item.id === state.selected)!
  const to = nextLane(deal.lane)
  const open = state.deals.filter((item) => item.lane !== 'followup')
  const pipeline = open.reduce((sum, item) => sum + item.value, 0)

  return (
    <div
      className="@container relative overflow-hidden rounded-md border border-line-strong bg-window text-ink shadow-[0_24px_60px_-28px_rgba(26,25,23,0.28),0_2px_6px_-2px_rgba(26,25,23,0.08)]"
      style={{ '--sc-accent': '#6a2fd8', ...windowTokens } as CSSProperties}
    >
      <p className="sr-only">
        An interactive illustration of the MBE sales platform with fictional customers. Deals move through enquiry,
        quoted, won and follow-up. Moving a deal matches its quote to a sale, enrols the customer in a campaign when
        they qualify and consent, and credits the win to a salesperson.
      </p>
      <div className={windowBody}>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-3 @xl:px-6">
          <span className="text-body font-bold leading-none tracking-tight text-(--sc-accent)">MBE</span>
          <span className="text-caption text-ink-muted">Active deals</span>
          <span className="ml-auto hidden items-center gap-2 @xl:flex">
            <span className="font-mono text-caption uppercase tracking-label text-ink-muted">{tenant.label}</span>
            <span className="rounded-[3px] border border-line px-2 py-0.5 font-mono text-caption">{tenant.value}</span>
          </span>
          <span className={`flex items-center gap-1.5 font-mono text-caption uppercase tracking-label ${toneText.positive}`}>
            <span aria-hidden className={`size-1.5 rounded-full ${toneFill.positive}`} />
            Mailbox synced
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5 @xl:px-6">
          <div role="group" aria-label="Filter by salesperson" className="flex flex-wrap gap-1.5">
            {[{ id: null, name: 'All' }, ...salespeople].map((person) => {
              const active = state.filter === person.id
              return (
                <button
                  key={person.id ?? 'all'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => dispatch({ type: 'filter', person: person.id })}
                  className={`min-h-8 rounded-full border px-3 text-caption transition-colors duration-150 ${
                    active
                      ? 'border-(--sc-accent) bg-(--sc-accent) text-white'
                      : 'border-line text-ink-muted hover:border-line-strong hover:text-ink'
                  }`}
                >
                  {person.name}
                </button>
              )
            })}
          </div>
          <p className="ml-auto font-mono text-caption tabular-nums text-ink-muted">
            {open.length} open · {money(pipeline)} in pipeline
          </p>
        </div>

        <div className="grid flex-1 grid-cols-2 @3xl:grid-cols-4">
          {lanes.map((lane, position) => {
            const inLane = state.deals.filter((item) => item.lane === lane.id)
            return (
              <section
                key={lane.id}
                aria-label={lane.label}
                className={`min-w-0 border-line bg-paper/50 ${position % 2 === 1 ? 'border-l' : ''} ${
                  position > 0 ? '@3xl:border-l' : ''
                } border-b px-3 pb-3 pt-2.5`}
              >
                <header className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <h3 className="whitespace-nowrap font-mono text-caption font-normal uppercase tracking-label text-ink-muted">
                    <span className="mr-1.5 text-ink-muted">0{position + 1}</span>
                    {lane.label}
                  </h3>
                  <span className="font-mono text-caption tabular-nums text-ink-muted">
                    {inLane.length} · {short(inLane.reduce((sum, item) => sum + item.value, 0))}
                  </span>
                </header>
                <ul className="min-h-[3rem] space-y-2">
                  {inLane.map((item) => (
                    <DealCard
                      key={item.id}
                      deal={item}
                      selected={item.id === state.selected}
                      dimmed={state.filter !== null && item.salesperson !== state.filter}
                      onSelect={() => dispatch({ type: 'select', id: item.id })}
                    />
                  ))}
                </ul>
              </section>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-paper/60 px-4 py-3 @xl:px-6">
          <p className="min-w-0 text-caption">
            <span className="mr-2 font-mono text-caption uppercase tracking-label text-ink-muted">Following</span>
            <span className="font-medium text-ink">{deal.customer}</span>
            <span className="text-ink-muted"> · {laneLabel(deal.lane)}</span>
          </p>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              disabled={!to}
              onClick={() => dispatch({ type: 'advance' })}
              className={`${button} border-(--sc-accent) bg-(--sc-accent) text-white enabled:hover:opacity-90`}
            >
              {to ? `Move to ${laneLabel(to)} →` : 'In follow-up'}
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: 'reset' })}
              className={`${button} border-line text-ink-muted hover:border-line-strong hover:text-ink`}
            >
              Reset
            </button>
          </div>
        </div>

        <Chain deal={deal} deals={state.deals} />

        <div role="log" aria-live="polite" className="border-t border-line px-4 py-3 @xl:px-6">
          <p className="font-mono text-caption uppercase tracking-label text-ink-muted">Automation log</p>
          <ul className="mt-2 space-y-1">
            {state.log.map((entry) => (
              <li key={`${entry.at}-${entry.text}`} className="flex gap-3 font-mono text-caption">
                <span className="shrink-0 tabular-nums text-ink-muted">{entry.at}</span>
                <span className="min-w-0 truncate text-ink-muted">{entry.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
