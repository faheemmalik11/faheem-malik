import type { Metadata } from 'next'

import { absoluteUrl } from '@/lib/site-config'
import type { SeoMeta, SiteSettings } from '@/sanity/lib/types'

/**
 * One place that turns content into page metadata, so routes do not each reimplement
 * titles, canonicals and sharing tags.
 *
 * Every field is optional on the way in. Nothing is invented when a value is missing —
 * a page simply carries less metadata rather than a fabricated description.
 */
type PageMeta = {
  path: string
  /** The page's own short title, e.g. "Projects". The site name is appended here. */
  title?: string
  description?: string
  /** Sharing-card copy, when it should differ from the title and description. */
  ogTitle?: string
  ogDescription?: string
  /** Absolute or root-relative image URL for sharing cards. */
  image?: string | null
  imageAlt?: string
  noIndex?: boolean
  type?: 'website' | 'article'
  publishedTime?: string
}

/** "Projects" becomes "Projects | Name", unless the title already carries the name. */
function withSiteName(title: string | undefined, siteName: string | undefined) {
  if (!title || !siteName || title.includes(siteName)) return title
  return `${title} | ${siteName}`
}

export async function buildMetadata(
  page: PageMeta,
  identity: SiteSettings | null,
): Promise<Metadata> {
  const defaults: SeoMeta | undefined = identity?.seo
  const siteName = identity?.name
  // Resolved in full here, rather than through a layout title template, so the browser
  // tab, search result and sharing card all carry the same title.
  const title = withSiteName(page.title, siteName) ?? defaults?.metaTitle ?? siteName
  const description = page.description ?? defaults?.metaDescription ?? identity?.heroStatement
  // The site-wide share copy is written for the homepage, so a page with a title or
  // description of its own never inherits it.
  const siteShare = page.title || page.description ? undefined : defaults
  const shareTitle = page.ogTitle ?? siteShare?.ogTitle ?? title
  const shareDescription = page.ogDescription ?? siteShare?.ogDescription ?? description
  const canonical = absoluteUrl(page.path)
  // Pages without their own image share the site-wide one; with neither, the card is
  // simply text-only.
  const image = page.image ?? (await shareImageUrl(defaults?.ogImage ?? identity?.avatar))

  const imageAlt = page.imageAlt ?? title

  const metadata: Metadata = {
    alternates: { canonical },
    openGraph: {
      type: page.type ?? 'website',
      url: canonical,
      ...(shareTitle ? { title: shareTitle } : {}),
      ...(shareDescription ? { description: shareDescription } : {}),
      ...(siteName ? { siteName } : {}),
      ...(image ? { images: [{ url: image, ...(imageAlt ? { alt: imageAlt } : {}) }] } : {}),
      ...(page.publishedTime ? { publishedTime: page.publishedTime } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      ...(shareTitle ? { title: shareTitle } : {}),
      ...(shareDescription ? { description: shareDescription } : {}),
      ...(image ? { images: [{ url: image, ...(imageAlt ? { alt: imageAlt } : {}) }] } : {}),
    },
  }

  if (title) metadata.title = { absolute: title }
  if (description) metadata.description = description
  if (page.noIndex || defaults?.noIndex) {
    metadata.robots = { index: false, follow: false }
  }

  return metadata
}

/**
 * Resolves a Sanity image to an absolute URL for sharing cards, when one exists.
 *
 * Never throws. A sharing image is the most optional part of a page's metadata, and an
 * image builder that cannot start must not take the title, description and canonical
 * URL down with it.
 */
export async function shareImageUrl(image: unknown): Promise<string | null> {
  if (!image) return null

  try {
    const { urlForImage } = await import('@/sanity/lib/image')
    return urlForImage(image as never)?.width(1200).height(630).fit('crop').url() ?? null
  } catch (error) {
    console.warn('[seo] could not build a sharing image URL:', error)
    return null
  }
}
