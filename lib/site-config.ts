/**
 * The site's absolute origin, needed for canonical URLs, Open Graph images, the sitemap
 * and structured data. Declared once here rather than hardcoded per route.
 *
 * Set NEXT_PUBLIC_SITE_URL to the deployed origin (no trailing slash). The localhost
 * default keeps development working; production should always set it explicitly.
 */
const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()

export const siteUrl = (configured && configured.length > 0 ? configured : 'http://localhost:3000').replace(
  /\/+$/,
  '',
)

/** True when a real origin is configured, so callers can skip absolute-URL output. */
export const hasPublicSiteUrl = Boolean(configured)

export function absoluteUrl(path = '/') {
  return `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`
}
