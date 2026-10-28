'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * A quote held to a fixed number of lines so every column in the row is the same height.
 * When the words do not fit, the full review opens in a dialog instead of expanding in
 * place, which would push one column taller than its neighbours again. The toggle only
 * appears when the text is actually cut, measured after layout and on resize.
 */
export function TestimonialQuote({
  children,
  attribution,
  className = '',
}: {
  children: ReactNode
  attribution: ReactNode
  className?: string
}) {
  const text = useRef<HTMLParagraphElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [clamped, setClamped] = useState(false)

  useEffect(() => {
    const el = text.current
    if (!el) return
    const measure = () => setClamped(el.scrollHeight > el.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <blockquote className={`mt-4 max-w-reading text-ink ${className}`.trim()}>
        <p ref={text} className="line-clamp-7 whitespace-pre-line">
          {children}
        </p>
      </blockquote>

      {clamped ? (
        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          className="label mt-3 self-start text-ink-muted underline decoration-line decoration-1 underline-offset-[0.3em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
        >
          Read full review
        </button>
      ) : null}

      <dialog
        ref={dialog}
        aria-label="Full review"
        // A click on the backdrop lands on the dialog element itself, not its content.
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
        className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-[40rem] overflow-y-auto border border-line-strong bg-paper p-0 text-ink backdrop:bg-ink/40"
      >
        <div className="p-6 sm:p-10">
          <div className="flex items-start justify-between gap-6">
            <span aria-hidden className="-mt-2 h-9 font-serif text-display leading-none text-accent italic">
              &ldquo;
            </span>
            <button type="button" className="btn btn-quiet" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </div>
          <blockquote className="mt-4 text-body text-ink">
            <p className="whitespace-pre-line">{children}</p>
          </blockquote>
          <div className="mt-8 border-t border-line pt-5">{attribution}</div>
        </div>
      </dialog>
    </>
  )
}
