import type { MetadataRoute } from 'next'

import { absoluteUrl, hasPublicSiteUrl } from '@/lib/site-config'

/**
 * Studio and the development preview are never for crawlers. The sitemap is only
 * advertised once a real origin is configured, so a preview deployment does not point
 * crawlers at localhost.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/studio', '/studio/', '/dev/'],
    },
    ...(hasPublicSiteUrl ? { sitemap: absoluteUrl('/sitemap.xml') } : {}),
  }
}
