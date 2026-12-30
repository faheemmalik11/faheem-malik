import { absoluteUrl } from '@/lib/site-config'
import type { SiteSettings } from '@/sanity/lib/types'

/**
 * JSON-LD for the pages where it genuinely helps a search engine understand the page.
 * Values come from real content; nothing is asserted that the content does not contain.
 */
export function StructuredData({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Escaping `<` keeps any authored "</script>" from closing the tag early; JSON
      // parsers read < back as the same character.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

/** Drops empty values so the graph never carries blank or invented fields. */
export function compact<T extends Record<string, unknown>>(input: T): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(input).filter(([, value]) => {
      if (value === undefined || value === null || value === '') return false
      if (Array.isArray(value) && value.length === 0) return false
      return true
    }),
  )
}

// One id for the site's owner, so every page's graph names the same person rather than
// a new, unconnected Person each time.
export const personId = absoluteUrl('/#person')

/**
 * The full Person, for the two pages about them (homepage and About). `description`
 * is passed in so it can match the text that page actually shows.
 */
export function personSchema(
  identity: SiteSettings,
  { description, image }: { description?: string; image?: string | null },
) {
  return compact({
    '@type': 'Person',
    '@id': personId,
    name: identity.name,
    alternateName: identity.alternateName,
    url: absoluteUrl('/'),
    jobTitle: identity.tagline,
    description,
    image,
    email: identity.email ? `mailto:${identity.email}` : undefined,
    address: identity.location,
    sameAs: profileUrls(identity),
  })
}

/** Public profile URLs for `sameAs`: web links only, each listed once. */
export function profileUrls(identity: SiteSettings) {
  const urls = (identity.socialLinks ?? [])
    .map((link) => link.url?.trim())
    .filter((url): url is string => Boolean(url) && /^https?:\/\//.test(url))
  return [...new Set(urls)]
}

/** A pointer to that Person, for authorship on every other page. */
export function personRef(identity: SiteSettings | null) {
  return identity?.name ? { '@type': 'Person', '@id': personId, name: identity.name } : undefined
}
