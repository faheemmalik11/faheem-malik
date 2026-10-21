'use client'

import Link from 'next/link'
import { useEffect } from 'react'

/**
 * Shared recovery UI for the public site's error boundaries. A failed content read is a
 * real failure, so it is said plainly and logged rather than disguised as empty content.
 * The layout stays stable: no spinner, no animation, just an explanation.
 */
export function ErrorContent({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  useEffect(() => {
    console.error('[site] page failed to render:', error)
  }, [error])

  return (
    <main id="main" className="flex flex-1 items-center py-24">
      <div className="mx-auto w-full max-w-wide px-(--gutter)">
        <p className="label">Something went wrong</p>
        <h1 className="mt-5 max-w-[20ch] text-h1 font-medium text-ink">
          This page could not be loaded.
        </h1>
        <p className="mt-6 max-w-reading text-lead text-ink-muted">
          The content did not come back. It is usually temporary, and trying again often
          works.
        </p>
        <p className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
          <button
            type="button"
            onClick={retry}
            className="meta border border-line-strong px-4 py-2 text-ink transition-colors duration-150 hover:border-accent hover:text-accent"
          >
            Try again
          </button>
          <Link
            href="/"
            className="meta underline decoration-line decoration-1 underline-offset-[0.25em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
          >
            Home
          </Link>
        </p>
        {error.digest ? <p className="meta mt-6 text-ink-subtle">Reference: {error.digest}</p> : null}
      </div>
    </main>
  )
}
