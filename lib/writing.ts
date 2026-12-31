import { getSiteSettings, getWriting } from '@/sanity/lib/content'
import type { PostCard, PostSource, SanityImage, VideoMedia } from '@/sanity/lib/types'

import { fetchMediumItems, type MediumItem } from './medium'

// The unified Writing model. Native posts stay Sanity-owned — this is a feed/preview
// representation, not a replacement for a full post — while external items carry the
// link back to their original source.
//
// Writing is organized by content, not by platform: the source is preserved for
// attribution, never used to split the feed into tabs.

const DEFAULT_FEATURED_WRITING = 3

/**
 * Provenance of a feed item, mirroring the Sanity `post.source` values so the two
 * cannot drift apart. External items are either recorded by hand (LinkedIn, Medium)
 * or read from Medium's public RSS; there is no LinkedIn integration.
 */
export type WritingSource = PostSource

export type WritingImage =
  | { kind: 'sanity'; image: SanityImage }
  | { kind: 'external'; url: string }

export type WritingItem = {
  id: string
  title: string
  excerpt?: string
  publishedAt: string
  source: WritingSource
  /** Set for native posts, which have their own route. */
  slug?: string
  /** Set for external items, which link out to where they were published. */
  url?: string
  image?: WritingImage
  tags?: string[]
  isFeatured: boolean
  /** The post has a video, so lists mark it. */
  hasVideo?: boolean
  /** Shown beside a video post in lists: its own thumbnail, else its cover image. */
  thumbnail?: SanityImage
  video?: VideoMedia
  /** Set for native posts their author has kept out of search results. */
  noIndex?: boolean
}

export function normalizeSanityPost(post: PostCard): WritingItem {
  return {
    id: post._id,
    title: post.title,
    excerpt: post.excerpt,
    publishedAt: post.publishedAt,
    source: post.source,
    slug: post.source === 'native' ? post.slug : undefined,
    url: post.source === 'native' ? undefined : post.externalUrl,
    image: post.coverImage ? { kind: 'sanity', image: post.coverImage } : undefined,
    tags: post.tags,
    isFeatured: post.isFeatured ?? false,
    hasVideo: post.hasVideo ? true : undefined,
    thumbnail: post.hasVideo ? (post.videoThumbnail ?? post.coverImage) : undefined,
    video: post.hasVideo ? post.video : undefined,
    noIndex: post.noIndex,
  }
}

export function normalizeMediumItem(item: MediumItem): WritingItem {
  return {
    id: `medium:${item.id}`,
    title: item.title,
    excerpt: item.excerpt,
    publishedAt: item.publishedAt,
    source: 'medium',
    url: item.url,
    image: item.imageUrl ? { kind: 'external', url: item.imageUrl } : undefined,
    tags: item.categories,
    // Medium has no notion of editorial featuring; only Sanity curates.
    isFeatured: false,
  }
}

/**
 * Comparable form of an external URL. Medium's RSS links carry tracking query strings
 * (`?source=rss-...`), so query, hash, trailing slash and case are all ignored when
 * deciding whether two entries point at the same article.
 */
function urlIdentity(url: string | undefined): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    const path = parsed.pathname.replace(/\/+$/, '')
    return `${parsed.hostname.toLowerCase().replace(/^www\./, '')}${path.toLowerCase()}`
  } catch {
    // Not a parseable absolute URL; compare the raw string rather than guessing.
    return url.trim().toLowerCase() || null
  }
}

/** Newest first, with a stable tiebreak so equal dates never reorder between renders. */
function byRecency(a: WritingItem, b: WritingItem): number {
  const difference = Date.parse(b.publishedAt) - Date.parse(a.publishedAt)
  if (difference !== 0) return difference
  return a.id.localeCompare(b.id)
}

/**
 * Combines curated and external writing.
 *
 * Sanity wins any duplicate: if a post was recorded by hand and points at the same
 * article as a feed entry, the editorial version is the one that survives.
 */
export function mergeWriting(
  sanityItems: WritingItem[],
  externalItems: WritingItem[],
): WritingItem[] {
  const claimed = new Set(
    sanityItems.map((item) => urlIdentity(item.url)).filter((id): id is string => id !== null),
  )

  const deduped = externalItems.filter((item) => {
    const identity = urlIdentity(item.url)
    return identity === null || !claimed.has(identity)
  })

  return [...sanityItems, ...deduped].sort(byRecency)
}

/**
 * Medium is optional, so its failures are contained here: the feed falls back to the
 * Sanity writing that is already available rather than failing as a whole.
 *
 * `fetchMediumItems` already absorbs network and parse failures. This catch exists for
 * anything unexpected beyond that — it is logged as an error, not quietly swallowed,
 * so a real defect stays visible while native writing still renders.
 */
async function externalWritingItems(mediumUsername: string | null | undefined) {
  try {
    const items = await fetchMediumItems(mediumUsername)
    return items.map(normalizeMediumItem)
  } catch (error) {
    console.error('[writing] unexpected failure building external writing:', error)
    return []
  }
}

/**
 * Reading the Medium handle must not be able to hide a genuine Sanity outage: if the
 * primary content query fails, `getWriting()` below surfaces it. This lookup only
 * decides whether an optional source is configured.
 */
async function mediumUsername(): Promise<string | null> {
  try {
    const settings = await getSiteSettings()
    return settings?.mediumUsername ?? null
  } catch (error) {
    console.warn('[writing] could not read Medium configuration:', error)
    return null
  }
}

/** The unified `/blog` feed: written Sanity posts plus Medium, newest first. */
export async function getWritingFeed(): Promise<WritingItem[]> {
  const [posts, username] = await Promise.all([getWriting(), mediumUsername()])
  const externalItems = await externalWritingItems(username)

  // A post with a video is a talk: it is listed on /talks and nowhere else.
  const written = posts.filter((post) => !post.hasVideo)

  return mergeWriting(written.map(normalizeSanityPost), externalItems)
}

/** Homepage preview: editorially featured writing first, then most recent. */
export async function getFeaturedWritingFeed(
  limit: number = DEFAULT_FEATURED_WRITING,
): Promise<WritingItem[]> {
  const feed = await getWritingFeed()

  return feed
    .slice()
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || byRecency(a, b))
    .slice(0, limit)
}
