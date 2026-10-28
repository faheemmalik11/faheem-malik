import { usingFixtures } from '@/lib/dev-content'
import type { WritingItem } from '@/lib/writing'

/** Image URLs for the blog list: a post's own thumbnail, else its Sanity cover. */
export async function getWritingThumbs(items: WritingItem[]): Promise<Record<string, string>> {
  const thumbs: Record<string, string> = {}
  if (usingFixtures) return thumbs

  const { urlForImage } = await import('@/sanity/lib/image')
  for (const item of items) {
    const source = item.thumbnail ?? (item.image?.kind === 'sanity' ? item.image.image : null)
    const url = source ? urlForImage(source)?.width(800).url() : null
    if (url) thumbs[item.id] = url
  }
  return thumbs
}
