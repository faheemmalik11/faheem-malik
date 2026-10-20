import { NotFoundContent } from '@/components/site/not-found-content'
import { SiteHeader } from '@/components/site/site-header'
import { getIdentity } from '@/lib/dev-content'

import './globals.css'

export const metadata = { title: 'Page not found' }

/**
 * Unmatched URLs land here, outside the public site's layout, so the header is added
 * back to keep the usual navigation. A content failure only costs the header: an
 * unknown address should still answer with a 404, not an error page.
 */
export default async function NotFound() {
  const identity = await getIdentity().catch((error) => {
    console.error('[not-found] could not load site settings for the header:', error)
    return null
  })

  return (
    <>
      {identity ? <SiteHeader name={identity.name} /> : null}
      <NotFoundContent />
    </>
  )
}
