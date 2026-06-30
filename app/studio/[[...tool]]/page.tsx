/**
 * Catch-all route that mounts the embedded Sanity Studio at /studio.
 * The Studio is a single-page app and handles its own client-side routing under /studio.
 */
import Studio from './Studio'

// Studio sets its own <title>, viewport, and `noindex` robots meta.
export {metadata, viewport} from 'next-sanity/studio'

// The shell is static; the Studio hydrates and runs entirely client-side.
export const dynamic = 'force-static'

export default function StudioPage() {
  return <Studio />
}
