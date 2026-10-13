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
  title?: string
  description?: string
  /** Absolute or root-relative image URL for sharing cards. */
  image?: string | null
  noIndex?: boolean
  type?: 'website' | 'article'
  publishedTime?: string
}

export function buildMetadata(page: PageMeta, identity: SiteSettings | null): Metadata {
  const defaults: SeoMeta | undefined = identity?.seo
  const siteName = identity?.name
  const title = page.title ?? defaults?.metaTitle ?? siteName
  const description = page.description ?? defaults?.metaDescription
  const canonical = absoluteUrl(page.path)
  const image = page.image ?? null

  const metadata: Metadata = {
    alternates: { canonical },
    openGraph: {
      type: page.type ?? 'website',
      url: canonical,
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...(siteName ? { siteName } : {}),
      ...(image ? { images: [{ url: image }] } : {}),
      ...(page.publishedTime ? { publishedTime: page.publishedTime } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...(image ? { images: [image] } : {}),
    },
  }

  if (title) metadata.title = title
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
