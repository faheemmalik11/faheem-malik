'use client'

import { useRef, useState, type CSSProperties, type ReactNode } from 'react'

export type ServiceTile = {
  id: string
  title: string
  iconUrl: string | null
  description: ReactNode | null
}

const pixel = 'font-[family-name:var(--font-pixel)] text-[1.25rem] leading-none tracking-[0.06em] uppercase'

/** Drawn through a mask so an uploaded SVG takes the site's ink and accent instead of its own colours. */
function Icon({ url }: { url: string }) {
  const mask = `url("${url}") center / 1.25rem 1.25rem no-repeat`
  return (
    <span aria-hidden className="grid size-10 place-items-center rounded-[4px] border border-line-strong bg-paper transition-colors duration-200 group-hover:border-accent/50">
      <span className="size-5 bg-ink-muted transition-colors duration-200 group-hover:bg-accent" style={{ mask, WebkitMask: mask } as CSSProperties} />
    </span>
  )
}

/**
 * Six kinds of work as ruled tiles: a title and the first lines of what it involves. The
 * whole tile opens the full description in a dialog, which keeps the grid one even height
 * however long any single description is, and reads the same to a keyboard or a screen reader.
 */
export function ServiceGrid({ services }: { services: ServiceTile[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const opened = services.find((service) => service.id === openId)
  const openedIndex = services.findIndex((service) => service.id === openId)

  const show = (id: string) => {
    setOpenId(id)
    dialog.current?.showModal()
  }

  return (
    <>
      <ul className="grid border-t border-l border-line-strong sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service, i) => (
          <li key={service.id} className="border-r border-b border-line-strong">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => show(service.id)}
              className="group crop-reveal relative isolate flex h-full w-full flex-col p-6 text-left [--crop-gap:-1px] focus-visible:-outline-offset-4 sm:p-7"
            >
              <span
                aria-hidden
                className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-paper transition-transform duration-500 ease-(--ease-out) group-hover:scale-y-100 group-focus-visible:scale-y-100"
              />
              <span className="flex items-start justify-between gap-4">
                {service.iconUrl ? <Icon url={service.iconUrl} /> : <span aria-hidden className="size-10" />}
                <span aria-hidden className={`${pixel} text-ink-subtle transition-colors duration-200 group-hover:text-accent`}>
                  S-{String(i + 1).padStart(2, '0')}
                </span>
              </span>
              <span className="mt-8 block text-h3 font-medium text-ink">{service.title}</span>
              {service.description ? (
                <span className="mt-3 line-clamp-3 text-small text-ink-muted">{service.description}</span>
              ) : null}
              <span
                className={`${pixel} mt-auto flex items-center gap-2 pt-6 text-ink-muted transition-colors duration-200 group-hover:text-accent`}
              >
                Read more
                <span aria-hidden className="transition-transform duration-300 ease-(--ease-out) group-hover:rotate-90">
                  +
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={opened?.title ?? 'Service'}
        onClose={() => setOpenId(null)}
        // A click on the backdrop lands on the dialog element itself, not its content.
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
        className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-[38rem] overflow-y-auto border border-line-strong bg-paper p-0 text-ink backdrop:bg-ink/40"
      >
        {opened ? (
          <div className="p-6 sm:p-10">
            <div className="flex items-start justify-between gap-6">
              <div className="flex items-center gap-4">
                {opened.iconUrl ? <Icon url={opened.iconUrl} /> : null}
                <span aria-hidden className={`${pixel} text-ink-subtle`}>
                  S-{String(openedIndex + 1).padStart(2, '0')}
                </span>
              </div>
              <button type="button" className="btn btn-quiet" onClick={() => dialog.current?.close()}>
                Close
              </button>
            </div>
            <h3 className="mt-8 text-h2 font-medium text-ink">{opened.title}</h3>
            {opened.description ? (
              <p className="mt-5 text-body whitespace-pre-line text-ink-muted">{opened.description}</p>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  )
}
