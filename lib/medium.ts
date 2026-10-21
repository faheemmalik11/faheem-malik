import Parser from 'rss-parser'

import { withoutEmDash } from '@/lib/typography'

// Medium is an optional external source. Everything here is server-side and must
// degrade to "no items" rather than failing the page: see `lib/writing.ts` for how
// the unified feed isolates this source.

/** Medium publishes rarely and this is a personal site, so an hour is plenty. */
const MEDIUM_REVALIDATE_SECONDS = 3600

/** Hard ceiling so a hanging feed cannot stall a server render. */
const MEDIUM_TIMEOUT_MS = 8000

const EXCERPT_MAX_LENGTH = 200

/** A Medium RSS entry, reduced to the fields the site actually uses. */
export type MediumItem = {
  id: string
  title: string
  excerpt?: string
  url: string
  publishedAt: string
  imageUrl?: string
  categories?: string[]
}

/**
 * Medium delivers the article body in the RSS `content:encoded` namespace, which
 * rss-parser exposes under that literal key rather than as `content`/`contentSnippet`.
 * Declaring the fields keeps them typed instead of reaching in with `any`.
 */
type MediumFields = {
  'content:encoded'?: string
  'content:encodedSnippet'?: string
}

type MediumFeedItem = Parser.Item & MediumFields

const parser = new Parser<Record<string, unknown>, MediumFields>({
  customFields: { item: ['content:encoded', 'content:encodedSnippet'] },
})

/**
 * The schema asks for the handle without a leading `@`, but the feed URL needs one.
 * Tolerate an author typing it either way.
 */
function mediumFeedUrl(username: string): string {
  const handle = username.trim().replace(/^@+/, '')
  return `https://medium.com/feed/@${encodeURIComponent(handle)}`
}

/** Strips tags and collapses whitespace. Medium's RSS body is messy embedded HTML. */
function toPlainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text
  const clipped = text.slice(0, max)
  const lastSpace = clipped.lastIndexOf(' ')
  return `${(lastSpace > max * 0.6 ? clipped.slice(0, lastSpace) : clipped).trimEnd()}…`
}

function firstImageUrl(html: string | undefined): string | undefined {
  if (!html) return undefined
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i)
  return match?.[1]
}

/**
 * Fetches the raw feed. Returns null for any external failure — unreachable host,
 * non-OK response, or timeout — so the caller treats Medium as simply absent.
 */
async function readFeed(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: { accept: 'application/rss+xml, application/xml, text/xml' },
      // A signal opts this request out of per-render memoization but not the data
      // cache, so the revalidate window below still applies.
      signal: AbortSignal.timeout(MEDIUM_TIMEOUT_MS),
      next: { revalidate: MEDIUM_REVALIDATE_SECONDS },
    })

    if (!response.ok) {
      console.warn(`[medium] feed returned ${response.status} for ${url}`)
      return null
    }

    return await response.text()
  } catch (error) {
    console.warn(`[medium] feed request failed for ${url}:`, error)
    return null
  }
}

/** Malformed RSS counts as an external failure, so parse errors return null too. */
async function parseFeed(xml: string): Promise<Parser.Output<MediumFields> | null> {
  try {
    return await parser.parseString(xml)
  } catch (error) {
    console.warn('[medium] feed could not be parsed:', error)
    return null
  }
}

/** Items missing a title, link or date cannot be rendered or sorted; drop them. */
function toMediumItem(item: MediumFeedItem): MediumItem | null {
  const url = item.link?.trim()
  const title = item.title ? withoutEmDash(item.title.trim()) : undefined
  const publishedAt = item.isoDate ?? item.pubDate

  if (!url || !title || !publishedAt) return null

  const body = item['content:encoded'] ?? item.content
  const snippet =
    item['content:encodedSnippet']?.trim() ||
    item.contentSnippet?.trim() ||
    toPlainText(body ?? item.summary ?? '')

  return {
    id: item.guid?.trim() || url,
    title,
    url,
    publishedAt: new Date(publishedAt).toISOString(),
    excerpt: snippet ? truncate(withoutEmDash(snippet), EXCERPT_MAX_LENGTH) : undefined,
    imageUrl: firstImageUrl(body) ?? item.enclosure?.url,
    categories: item.categories?.length ? item.categories : undefined,
  }
}

/**
 * Reads the configured Medium feed.
 *
 * Returns an empty array when no username is configured or when the feed is
 * unavailable/malformed. Mapping happens outside the guarded network and parse steps
 * on purpose: a defect in our own transformation should surface rather than be
 * reported as a Medium outage.
 */
export async function fetchMediumItems(
  username: string | null | undefined,
): Promise<MediumItem[]> {
  if (!username?.trim()) return []

  const xml = await readFeed(mediumFeedUrl(username))
  if (xml === null) return []

  const feed = await parseFeed(xml)
  if (feed === null) return []

  return feed.items
    .map(toMediumItem)
    .filter((item): item is MediumItem => item !== null)
}
