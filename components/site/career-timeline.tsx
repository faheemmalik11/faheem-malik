'use client'

import { useId, useState, type ReactNode } from 'react'

import { Arrow } from '@/components/primitives/arrow'

export type CareerEntry = {
  id: string
  title: string
  place?: string
  dates: string
  length?: string
  kind: string
  current: boolean
  body?: ReactNode
  credentialUrl?: string
}

const pixel = 'font-[family-name:var(--font-pixel)] text-[1.25rem] leading-none tracking-[0.06em] uppercase'

/**
 * A rail of roles and qualifications, newest first, read top to bottom as time running back.
 * Each row gives the facts you scan for (when, what, where, for how long); anything longer
 * folds away until asked for, so the history stays short on the page. The current role is
 * open to begin with. A row with nothing more to say is not a button.
 */
export function CareerTimeline({ entries }: { entries: CareerEntry[] }) {
  return (
    <div className="max-w-[64rem]">
      <p aria-hidden className={`${pixel} flex items-center gap-3 text-accent`}>
        <span className="relative flex size-2.5 items-center justify-center">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent/50 motion-reduce:hidden" />
          <span className="relative size-1.5 rounded-full bg-accent" />
        </span>
        Now
      </p>
      <ol className="mt-5">
        {entries.map((entry, i) => (
          <Row key={entry.id} entry={entry} last={i === entries.length - 1} />
        ))}
      </ol>
      <p aria-hidden className={`${pixel} mt-2 text-ink-subtle`}>
        Start
      </p>
    </div>
  )
}

function Row({ entry, last }: { entry: CareerEntry; last: boolean }) {
  const expandable = Boolean(entry.body || entry.credentialUrl)
  const [open, setOpen] = useState(entry.current && expandable)
  const panel = useId()

  const heading = (
    <>
      <span className="min-w-0">
        <span className="block text-h2 font-medium text-ink transition-transform duration-300 ease-(--ease-out) group-hover/row:translate-x-1 group-focus-visible/row:translate-x-1">
          {entry.title}
        </span>
        {entry.place ? <span className="meta mt-1.5 block">{entry.place}</span> : null}
      </span>
      {expandable ? (
        <span
          aria-hidden
          className="relative mt-1.5 grid size-8 shrink-0 place-items-center border border-line-strong bg-paper transition-colors duration-200 group-hover/row:border-accent group-hover/row:text-accent"
        >
          <span className="absolute h-px w-3 bg-current" />
          <span className="absolute h-3 w-px origin-center bg-current transition-transform duration-300 ease-(--ease-out) group-aria-expanded/row:scale-y-0" />
        </span>
      ) : null}
    </>
  )

  return (
    <li className="group relative isolate grid grid-cols-[1.75rem_1fr] gap-x-4 lg:grid-cols-[10rem_2rem_1fr] lg:gap-x-6">
      {expandable ? (
        <span
          aria-hidden
          className="absolute inset-y-0 -inset-x-4 -z-10 origin-left scale-x-0 bg-paper transition-transform duration-500 ease-(--ease-out) group-hover:scale-x-100 group-has-[button:focus-visible]:scale-x-100"
        />
      ) : null}

      {/* When, set where the eye starts, and for how long. */}
      <p className={`${pixel} col-start-2 row-start-1 pt-6 text-ink lg:col-start-1 lg:pt-8 lg:text-right`}>
        {entry.dates}
        {entry.length ? <span className="mt-2 block text-ink-subtle">{entry.length}</span> : null}
      </p>

      {/* The rail: a node per entry, the line between them warming towards the present. */}
      <span aria-hidden className="relative col-start-1 row-span-2 row-start-1 lg:col-start-2">
        <span
          className={`absolute top-[1.65rem] left-1/2 size-[11px] -translate-x-1/2 rounded-full border transition-[transform,background-color,border-color] duration-300 group-hover:scale-125 lg:top-[2.2rem] ${
            entry.current
              ? 'border-accent bg-accent shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-accent)_16%,transparent)]'
              : 'border-ink-subtle bg-surface group-hover:border-accent'
          }`}
        />
        {!last ? (
          <span className="absolute top-[calc(1.65rem+11px)] -bottom-px left-1/2 w-px -translate-x-1/2 bg-linear-to-b from-line-strong to-line-strong/40 lg:top-[calc(2.2rem+11px)]" />
        ) : null}
      </span>

      <div className="col-start-2 row-start-2 pt-2 pb-8 lg:col-start-3 lg:row-start-1 lg:pt-7 lg:pb-10">
        {expandable ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panel}
            onClick={() => setOpen((v) => !v)}
            className="group/row flex w-full items-start justify-between gap-4 text-left focus-visible:outline-offset-8"
          >
            {heading}
          </button>
        ) : (
          <div className="group/row flex items-start justify-between gap-4">{heading}</div>
        )}

        <p className="label mt-3">{entry.kind}</p>

        {expandable ? (
          <div
            id={panel}
            className={`grid transition-[grid-template-rows] duration-300 ease-(--ease-out) motion-reduce:transition-none ${
              open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
            }`}
            inert={!open}
          >
            <div className="overflow-hidden">
              <div className="pt-4">
                {entry.body ? <p className="max-w-reading text-body text-ink-muted">{entry.body}</p> : null}
                {entry.credentialUrl ? (
                  <p className="mt-4">
                    <a
                      href={entry.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-quiet"
                    >
                      View credential
                      <span className="sr-only"> (opens in a new tab)</span>
                      <Arrow direction="up-right" />
                    </a>
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </li>
  )
}
