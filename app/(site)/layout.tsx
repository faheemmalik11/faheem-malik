import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { ScrollCue } from '@/components/site/scroll-cue'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { getIdentity } from '@/lib/dev-content'

// Covers pages with a fixed title, such as the 404. Content pages resolve their full
// title through lib/seo.ts.
export async function generateMetadata(): Promise<Metadata> {
  const identity = await getIdentity()
  return identity?.name
    ? { title: { template: `%s | ${identity.name}`, default: identity.name } }
    : {}
}

/**
 * Chrome for the public site. Kept in a route group so it never wraps /studio, which
 * renders Sanity's own full-screen application.
 */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const identity = await getIdentity()

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-line-strong focus:bg-paper focus:px-3 focus:py-2 focus:text-small"
      >
        Skip to content
      </a>
      {identity ? <SiteHeader name={identity.name} /> : null}
      {children}
      <ScrollCue />
      <div aria-hidden className="hairlines" />
      {identity ? <SiteFooter identity={identity} /> : null}
    </>
  )
}
