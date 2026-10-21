/**
 * DEVELOPMENT ONLY — a fictional product interface for the visual direction study.
 *
 * A static mockup of the slotting review console described by the warehouse fixture
 * project: a nightly job proposes which stock should move closer to dispatch, and a
 * supervisor approves or overrules each one. Every figure is invented but internally
 * consistent — pick counts fall down the list, walk saved tracks pick volume, the
 * overruled row is the low-confidence one, and the handheld route visits the same
 * locations the proposals create.
 *
 * Desktop and mobile are composed separately rather than one being a crop of the other.
 * No state, no data fetching, no charting dependency: both charts are inline SVG.
 */

type Proposal = {
  sku: string
  item: string
  from: string
  to: string
  picks: string
  walk: string
  confidence: string
  status?: 'overruled'
}

const proposals: Proposal[] = [
  { sku: '48-2210', item: 'Nitrile gloves (L), case of 10', from: 'H-41-C', to: 'A-07-B', picks: '1,284', walk: '212 m', confidence: '0.94' },
  { sku: '61-0094', item: 'Thermal labels 4×6, roll of 12', from: 'G-18-A', to: 'B-02-C', picks: '968', walk: '164 m', confidence: '0.91' },
  { sku: '22-7781', item: 'Stretch wrap, 20µ', from: 'F-33-B', to: 'A-11-A', picks: '742', walk: '131 m', confidence: '0.88' },
  { sku: '09-4412', item: 'Carton 310 × 220 × 150', from: 'H-05-D', to: 'C-04-B', picks: '690', walk: '98 m', confidence: '0.82' },
  { sku: '73-1150', item: 'Pallet corner board, 1.2 m', from: 'E-27-C', to: 'D-09-A', picks: '415', walk: '61 m', confidence: '0.71', status: 'overruled' },
]

/** Median seconds per pick, eight consecutive weeks. The decline is the project's result. */
const pickTime = [470, 462, 455, 441, 430, 418, 399, 372]

/** Share of total picks by aisle after re-slotting: demand now sits in the near aisles. */
const aisles = [68, 54, 41, 28, 19, 14, 9, 6]
const aisleIds = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

function PickTimeChart({ height = 54 }: { height?: number }) {
  const w = 240
  const min = Math.min(...pickTime) - 14
  const max = Math.max(...pickTime) + 8
  const x = (i: number) => (i / (pickTime.length - 1)) * w
  const y = (v: number) => height - ((v - min) / (max - min)) * height
  const line = pickTime.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')

  return (
    <svg
      viewBox={`0 0 ${w} ${height}`}
      className="w-full"
      preserveAspectRatio="none"
      role="img"
      aria-label="Median pick time falling over eight weeks"
    >
      <path d={`${line} L${w},${height} L0,${height} Z`} fill="var(--color-accent)" opacity="0.08" />
      <path d={line} fill="none" stroke="var(--color-accent)" strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function AisleChart() {
  return (
    <div className="flex items-end gap-[4px]" aria-label="Pick share by aisle">
      {aisles.map((share, i) => (
        <div key={aisleIds[i]} className="flex flex-1 flex-col items-center gap-1.5">
          <div
            className={share >= 40 ? 'w-full bg-accent/70' : 'w-full bg-ink/12'}
            style={{ height: `${Math.round((share / 68) * 46)}px` }}
          />
          <span className="font-mono text-[10px] leading-none tracking-[0.04em] text-ink-subtle">
            {aisleIds[i]}
          </span>
        </div>
      ))}
    </div>
  )
}

function Metric({ label, value, delta }: { label: string; value: string; delta?: string }) {
  return (
    <div className="px-5 py-3.5 first:pl-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">{label}</p>
      <p className="mt-1.5 flex items-baseline gap-2">
        <span className="text-[19px] font-medium tabular-nums leading-none text-ink">{value}</span>
        {delta ? <span className="font-mono text-[12px] tabular-nums text-accent">{delta}</span> : null}
      </p>
    </div>
  )
}

/**
 * Desktop console. The app sidebar was replaced with a window title bar and segmented
 * tabs: it reads more like a product window, drops a column of chrome that said
 * nothing, and gives the proposals table the width it needs to stay legible.
 */
export function DevSlottingConsole() {
  return (
    <div className="flex w-full flex-col overflow-hidden bg-white text-ink">
      {/* Title bar */}
      <header className="flex shrink-0 items-center gap-5 border-b border-line px-6 py-3">
        <span className="flex items-center gap-2.5">
          <span className="size-[9px] rounded-full bg-accent" />
          <span className="text-[13px] font-medium">Meridian Slotting</span>
        </span>
        <span className="flex items-center border border-line">
          {['Proposals', 'Aisles', 'History'].map((tab) => (
            <span
              key={tab}
              className={
                tab === 'Proposals'
                  ? 'bg-accent/10 px-3 py-[5px] font-mono text-[11px] tracking-[0.04em] text-accent'
                  : 'px-3 py-[5px] font-mono text-[11px] tracking-[0.04em] text-ink-subtle'
              }
            >
              {tab}
            </span>
          ))}
        </span>
        <span className="ml-auto flex items-center gap-4">
          <span className="font-mono text-[12px] tabular-nums text-ink-subtle">DC-2 · Mon 28 Apr</span>
          <span className="border border-accent/30 bg-accent/8 px-2.5 py-[4px] font-mono text-[12px] tabular-nums text-accent">
            14 awaiting review
          </span>
        </span>
      </header>

      {/* Metric strip */}
      <div className="flex shrink-0 divide-x divide-line border-b border-line">
        <Metric label="Median pick time" value="6m 12s" delta="−18%" />
        <Metric label="Proposals tonight" value="14" />
        <Metric label="Accepted" value="9 in 10" />
        <Metric label="Fast movers in zone A" value="68%" delta="+37pt" />
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Proposals. SKU folded into the item cell to drop a column. */}
        <div className="min-w-0 flex-1">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-line text-left font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">
                <th className="py-2.5 pl-6 pr-4 font-normal">Item</th>
                <th className="px-4 py-2.5 font-normal">Move</th>
                <th className="px-4 py-2.5 text-right font-normal">Picks / wk</th>
                <th className="px-4 py-2.5 text-right font-normal">Walk saved</th>
                <th className="px-4 py-2.5 pr-6 text-right font-normal">Conf.</th>
              </tr>
            </thead>
            <tbody>
              {proposals.map((row) => (
                <tr key={row.sku} className="border-b border-line/60">
                  <td className="py-3 pl-6 pr-4">
                    <span className="block text-[13px] leading-tight text-ink">{row.item}</span>
                    <span className="mt-1 flex items-center gap-2">
                      <span className="font-mono text-[11px] tabular-nums text-ink-subtle">{row.sku}</span>
                      {row.status === 'overruled' ? (
                        <span className="border border-line-strong px-1.5 py-px font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                          Overruled
                        </span>
                      ) : null}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2 font-mono text-[12px] tabular-nums">
                      <span className="text-ink-subtle line-through">{row.from}</span>
                      <span className="text-ink-subtle">→</span>
                      <span className="font-medium text-ink">{row.to}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[12px] tabular-nums text-ink-muted">{row.picks}</td>
                  <td className="px-4 py-3 text-right font-mono text-[12px] tabular-nums text-ink-muted">{row.walk}</td>
                  <td className="px-4 py-3 pr-6 text-right font-mono text-[12px] tabular-nums text-ink-muted">{row.confidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* The evidence behind the proposals. */}
        <aside className="hidden w-[286px] shrink-0 border-l border-line px-6 py-5 xl:block">
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">Median pick time</p>
          <p className="mt-1 font-mono text-[12px] tabular-nums text-ink-muted">Eight weeks</p>
          <div className="mt-3">
            <PickTimeChart />
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[11px] tabular-nums text-ink-subtle">
            <span>7m 50s</span>
            <span className="text-accent">6m 12s</span>
          </div>

          <div className="mt-7 border-t border-line pt-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">Pick share by aisle</p>
            <div className="mt-3">
              <AisleChart />
            </div>
            <p className="mt-3.5 text-[12px] leading-relaxed text-ink-muted">
              A–C now absorb most picks. The same demand used to sit in F–H.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}

/**
 * Mobile composition. Not the desktop table cropped: one proposal in full, the two
 * metrics that moved, and the route the move produced — the same story at a size that
 * can actually be read.
 */
export function DevSlottingMobile() {
  const lead = proposals[0]

  return (
    <div className="flex w-full flex-col overflow-hidden bg-white text-ink">
      <header className="flex items-center justify-between border-b border-line px-4 py-3">
        <span className="flex items-center gap-2">
          <span className="size-[8px] rounded-full bg-accent" />
          <span className="text-[13px] font-medium">Meridian Slotting</span>
        </span>
        <span className="border border-accent/30 bg-accent/8 px-2 py-[3px] font-mono text-[11px] tabular-nums text-accent">
          14 tonight
        </span>
      </header>

      {/* One proposal, in full. */}
      <div className="border-b border-line px-4 py-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">
          Top proposal
        </p>
        <p className="mt-2 text-[15px] leading-snug text-ink">{lead.item}</p>
        <p className="mt-1 font-mono text-[11px] tabular-nums text-ink-subtle">{lead.sku}</p>

        <div className="mt-3.5 flex items-center gap-2.5 font-mono text-[13px] tabular-nums">
          <span className="text-ink-subtle line-through">{lead.from}</span>
          <span className="text-ink-subtle">→</span>
          <span className="font-medium text-ink">{lead.to}</span>
        </div>

        <dl className="mt-4 flex gap-6 border-t border-line pt-3">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">Picks / wk</dt>
            <dd className="mt-1 text-[15px] font-medium tabular-nums">{lead.picks}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">Walk saved</dt>
            <dd className="mt-1 text-[15px] font-medium tabular-nums">{lead.walk}</dd>
          </div>
        </dl>
      </div>

      {/* The metric that moved. */}
      <div className="border-b border-line px-4 py-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">
          Median pick time
        </p>
        <p className="mt-2 flex items-baseline gap-2.5">
          <span className="text-[26px] font-medium leading-none tabular-nums">6m 12s</span>
          <span className="font-mono text-[13px] tabular-nums text-accent">−18%</span>
        </p>
        <div className="mt-3.5">
          <PickTimeChart height={40} />
        </div>
        <p className="mt-1.5 flex justify-between font-mono text-[11px] tabular-nums text-ink-subtle">
          <span>7m 50s · eight weeks ago</span>
          <span className="text-accent">now</span>
        </p>
      </div>

      {/* What it did to the floor. */}
      <div className="flex items-baseline justify-between px-4 py-3.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">
          Route 14 walk
        </span>
        <span className="font-mono text-[13px] tabular-nums">
          <span className="font-medium text-ink">412 m</span>
          <span className="text-ink-subtle"> · was 689 m</span>
        </span>
      </div>
    </div>
  )
}

/** Tertiary layer: the supervisor's override, which the story turns on being kept. */
export function DevOverruleCard() {
  return (
    <div className="w-[292px] border border-line-strong bg-white p-4 shadow-[0_10px_28px_-10px_rgba(26,25,23,0.16)]">
      <div className="flex items-baseline justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">Override</p>
        <p className="font-mono text-[11px] tabular-nums text-ink-subtle">73-1150</p>
      </div>
      <p className="mt-2 text-[13px] leading-snug text-ink">Keep in E-27-C until the promo ships.</p>
      <p className="mt-2.5 text-[12px] leading-relaxed text-ink-muted">
        Moves back out in three weeks. Not worth the double handling.
      </p>
      <div className="mt-3.5 flex items-center justify-between border-t border-line pt-3">
        <p className="font-mono text-[11px] text-ink-muted">R. Shaikh · Shift 2</p>
        <p className="font-mono text-[11px] tabular-nums text-ink-subtle">02:41</p>
      </div>
    </div>
  )
}

/** Secondary layer: the picker's handheld, a small window overlapping the console. */
export function DevHandheldWindow() {
  const stops = [
    { loc: 'A-07-B', item: 'Nitrile gloves, L', done: true },
    { loc: 'A-11-A', item: 'Stretch wrap, 20µ', done: true },
    { loc: 'B-02-C', item: 'Thermal labels', done: false },
    { loc: 'C-04-B', item: 'Carton 310×220', done: false },
  ]

  return (
    <div className="w-[196px] overflow-hidden border border-line-strong bg-white shadow-[0_14px_34px_-12px_rgba(26,25,23,0.2)]">
      <header className="flex items-baseline justify-between border-b border-line px-3 py-2">
        <span className="text-[12px] font-medium">Route 14</span>
        <span className="font-mono text-[11px] tabular-nums text-ink-subtle">2 / 5</span>
      </header>
      <ul>
        {stops.map((stop) => (
          <li
            key={stop.loc}
            className="flex items-baseline gap-2 border-b border-line/60 px-3 py-[7px]"
          >
            <span
              className={`w-[48px] shrink-0 font-mono text-[11px] tabular-nums ${stop.done ? 'text-ink-subtle' : 'font-medium text-ink'}`}
            >
              {stop.loc}
            </span>
            <span
              className={`min-w-0 flex-1 truncate text-[11px] ${stop.done ? 'text-ink-subtle line-through' : 'text-ink-muted'}`}
            >
              {stop.item}
            </span>
          </li>
        ))}
      </ul>
      <footer className="px-3 py-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-subtle">Walk</p>
        <p className="mt-0.5 font-mono text-[12px] tabular-nums">
          <span className="font-medium text-ink">412 m</span>
          <span className="text-ink-subtle"> · was 689</span>
        </p>
      </footer>
    </div>
  )
}
