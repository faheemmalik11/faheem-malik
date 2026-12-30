import type { MetadataRoute } from 'next'

import { getAllWork, getWritingItems } from '@/lib/dev-content'
import { absoluteUrl } from '@/lib/site-config'

/**
 * Static routes plus every published project and native article. External writing is
 * deliberately excluded: those pages live on someone else's domain, and so is anything
 * its author marked noIndex.
 *
 * Content reads are allowed to throw. A Sanity outage then fails this regeneration and
 * the last complete sitemap keeps being served, instead of a short one that tells
 * crawlers most of the site has gone.
 *
 * Google ignores `priority` and `changeFrequency`, so they are left out. `lastModified`
 * is only set where the content records a real change.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = ['/', '/projects', '/writing', '/services', '/about'].map(
    (path) => ({ url: absoluteUrl(path) }),
  )

  const [projects, writing] = await Promise.all([getAllWork(), getWritingItems()])

  const projectRoutes: MetadataRoute.Sitemap = projects
    .filter((project) => !project.noIndex)
    .map((project) => ({
      url: absoluteUrl(`/projects/${project.slug}`),
      lastModified: project.updatedAt ? new Date(project.updatedAt) : undefined,
    }))

  const postRoutes: MetadataRoute.Sitemap = writing
    .filter((item) => item.source === 'native' && item.slug && !item.noIndex)
    .map((item) => ({
      url: absoluteUrl(`/posts/${item.slug}`),
      lastModified: new Date(item.publishedAt),
    }))

  return [...staticRoutes, ...projectRoutes, ...postRoutes]
}
