import type { ReactNode } from 'react'

/**
 * Chrome for the public site. Kept in a route group so it never wraps /studio, which
 * renders Sanity's own full-screen application.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-line-strong focus:bg-paper focus:px-3 focus:py-2 focus:text-small"
      >
        Skip to content
      </a>
      {children}
    </>
  )
}
