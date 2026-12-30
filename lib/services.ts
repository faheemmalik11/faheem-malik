import { getServiceList, usingFixtures } from '@/lib/dev-content'
import type { Service } from '@/sanity/lib/types'

export type ServiceEntry = Omit<Service, 'slug'> & { slug: string; iconUrl: string | null }

/** The fallback service anchor when a service has no slug of its own. */
export const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

// Icons are drawn as CSS masks, and a mask from another origin needs CORS headers that
// Sanity's image CDN does not send. Inlining the small SVG as a data URL avoids that; a
// fetch that fails drops only that icon.
async function iconDataUrl(url: string | undefined): Promise<string | null> {
  if (!url) return null
  const { CONTENT_REVALIDATE_SECONDS } = await import('@/sanity/lib/client')
  try {
    const response = await fetch(url, { next: { revalidate: CONTENT_REVALIDATE_SECONDS } })
    if (!response.ok || !response.headers.get('content-type')?.includes('svg')) return null
    const svg = await response.text()
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
  } catch {
    return null
  }
}

export async function getServiceEntries(): Promise<ServiceEntry[]> {
  const services = await getServiceList()
  const withSlug = services.map((service) => ({ ...service, slug: service.slug ?? slugify(service.title) }))
  if (usingFixtures) return withSlug.map((service) => ({ ...service, iconUrl: null }))

  const { urlForImage } = await import('@/sanity/lib/image')
  return Promise.all(
    withSlug.map(async (service) => ({
      ...service,
      iconUrl: await iconDataUrl(service.icon ? urlForImage(service.icon)?.url() : undefined),
    })),
  )
}
