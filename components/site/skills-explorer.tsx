'use client'

import { useId, useRef, useState } from 'react'

export type SkillGroup = { key: string; label: string; names: string[] }

const pixel = 'font-[family-name:var(--font-pixel)] text-[1.25rem] leading-none tracking-[0.06em] uppercase'
const two = (n: number) => String(n).padStart(2, '0')

/**
 * The skills as a small working window: pick a discipline, read what is in it. The names are
 * set in the site's own sans so they read as the technologies they are; only the chrome (tabs,
 * counts, the prompt line) is in the pixel face. "All" lays every discipline side by side for
 * anyone who wants the whole picture at once.
 */
export function SkillsExplorer({ groups }: { groups: SkillGroup[] }) {
  const [active, setActive] = useState<string>('all')
  const id = useId()
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const items = [{ key: 'all', label: 'All', names: [] as string[] }, ...groups]
  const total = groups.reduce((sum, group) => sum + group.names.length, 0)
  const current = groups.find((group) => group.key === active)

  // Arrow keys move between tabs, as on any tab list.
  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const step = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = (index + step + items.length) % items.length
    setActive(items[next].key)
    tabs.current[next]?.focus()
  }

  return (
    <div className="overflow-hidden rounded-md border border-line-strong bg-white shadow-[0_24px_60px_-28px_rgba(26,25,23,0.28),0_2px_6px_-2px_rgba(26,25,23,0.08)]">
      <div className="flex items-center justify-between gap-4 border-b border-line bg-paper/70 px-4 py-3">
        <p aria-hidden className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
        </p>
        <p className={`${pixel} truncate text-ink-muted`}>skills / {active}</p>
        <p className={`${pixel} text-ink-subtle`}>{two(current ? current.names.length : total)} items</p>
      </div>

      <div className="grid lg:grid-cols-[17rem_1fr]">
        <div
          role="tablist"
          aria-label="Skill categories"
          aria-orientation="vertical"
          className="flex overflow-x-auto border-b border-line [scrollbar-width:none] lg:block lg:overflow-visible lg:border-r lg:border-b-0 [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item, i) => {
            const selected = active === item.key
            const count = item.key === 'all' ? total : item.names.length
            return (
              <button
                key={item.key}
                ref={(el) => {
                  tabs.current[i] = el
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${item.key}`}
                aria-selected={selected}
                aria-controls={`${id}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(item.key)}
                onKeyDown={(event) => onKeyDown(event, i)}
                className="group relative flex shrink-0 items-baseline gap-3 px-4 py-3.5 text-left transition-colors duration-200 hover:bg-surface focus-visible:-outline-offset-2 aria-selected:bg-surface lg:w-full lg:justify-between lg:border-b lg:border-line lg:last:border-b-0"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-accent transition-transform duration-300 ease-(--ease-out) group-aria-selected:scale-x-100 lg:inset-y-0 lg:right-auto lg:h-auto lg:w-0.5 lg:scale-x-100 lg:scale-y-0 lg:origin-top lg:group-aria-selected:scale-y-100"
                />
                <span className="flex items-baseline gap-3">
                  <span aria-hidden className={`${pixel} text-ink-subtle transition-colors group-aria-selected:text-accent`}>
                    {two(i)}
                  </span>
                  <span className="whitespace-nowrap text-small font-medium text-ink-muted transition-colors group-hover:text-ink group-aria-selected:text-ink">
                    {item.label}
                  </span>
                </span>
                <span aria-hidden className={`${pixel} text-ink-subtle`}>
                  {two(count)}
                </span>
              </button>
            )
          })}
        </div>

        <div
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${active}`}
          tabIndex={0}
          className="min-h-72 p-5 sm:p-8"
        >
          <p aria-hidden className={`${pixel} flex items-center gap-1 text-ink-muted`}>
            <span className="text-accent">&gt;</span> ls ./{active}
            <span className="ml-1 inline-block h-[1em] w-[0.5em] bg-accent motion-safe:animate-pulse" />
          </p>

          {current ? (
            <ul key={current.key} className="mt-6 grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
              {current.names.map((name, i) => (
                <li
                  key={name}
                  className="group flex items-baseline gap-3 border-t border-line py-3.5 transition-colors duration-200 hover:border-accent"
                >
                  <span aria-hidden className={`${pixel} text-ink-subtle transition-colors group-hover:text-accent`}>
                    {two(i + 1)}
                  </span>
                  <span className="text-h3 font-medium text-ink">{name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div key="all" className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
              {groups.map((group) => (
                <section key={group.key}>
                  <h3 className="flex items-baseline justify-between border-b border-line-strong pb-2">
                    <button
                      type="button"
                      onClick={() => setActive(group.key)}
                      className="label text-ink underline decoration-transparent decoration-1 underline-offset-[0.3em] transition-colors hover:decoration-accent"
                    >
                      {group.label}
                    </button>
                    <span aria-hidden className={`${pixel} text-ink-subtle`}>
                      {two(group.names.length)}
                    </span>
                  </h3>
                  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 sm:block sm:space-y-1.5">
                    {group.names.map((name) => (
                      <li key={name} className="text-body text-ink-muted">
                        {name}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
