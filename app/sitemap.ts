import type { MetadataRoute } from 'next'

import { getAllWork, getWritingItems } from '@/lib/dev-content'
import { getServiceEntries } from '@/lib/services'
import { absoluteUrl } from '@/lib/site-config'

/**
 * Static routes plus every published service, project and native article. External writing is
 * deliberately excluded: those pages live on someone else's domain, and so is anything
 * its author marked noIndex.
 *
 * A Sanity failure must not produce a sitemap that silently claims the site has no
 * content, so content reads are isolated and the static routes are always listed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), changeFrequency: 'monthly', priority: 1 },
    { url: absoluteUrl('/projects'), changeFrequency: 'monthly', priority: 0.8 },
    { url: absoluteUrl('/writing'), changeFrequency: 'weekly', priority: 0.8 },
    { url: absoluteUrl('/services'), changeFrequency: 'monthly', priority: 0.8 },
    { url: absoluteUrl('/about'), changeFrequency: 'yearly', priority: 0.6 },
  ]

  const [projects, writing, services] = await Promise.all([
    getAllWork().catch((error) => {
      console.error('[sitemap] could not list projects:', error)
      return []
    }),
    getWritingItems().catch((error) => {
      console.error('[sitemap] could not list writing:', error)
      return []
    }),
    getServiceEntries().catch((error) => {
      console.error('[sitemap] could not list services:', error)
      return []
    }),
  ])

  const projectRoutes: MetadataRoute.Sitemap = projects
    .filter((project) => !project.noIndex)
    .map((project) => ({
      url: absoluteUrl(`/projects/${project.slug}`),
      lastModified: project.completedAt ? new Date(project.completedAt) : undefined,
      changeFrequency: 'yearly',
      priority: 0.7,
    }))

  const postRoutes: MetadataRoute.Sitemap = writing
    .filter((item) => item.source === 'native' && item.slug && !item.noIndex)
    .map((item) => ({
      url: absoluteUrl(`/posts/${item.slug}`),
      lastModified: new Date(item.publishedAt),
      changeFrequency: 'yearly',
      priority: 0.6,
    }))

  const serviceRoutes: MetadataRoute.Sitemap = services.map((service) => ({
    url: absoluteUrl(`/services/${service.slug}`),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  return [...staticRoutes, ...serviceRoutes, ...projectRoutes, ...postRoutes]
}
