import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url'

import { dataset, projectId } from '../env'

const builder = createImageUrlBuilder({ projectId, dataset })

/**
 * Builds a Sanity image URL. Callers add the transforms they need, e.g.
 * `urlForImage(coverImage).width(1200).url()`.
 *
 * Returns null for missing images so callers can branch instead of rendering a
 * broken URL — optional media is normal in this content model.
 */
export function urlForImage(source: SanityImageSource | null | undefined) {
  if (!source) return null
  return builder.image(source).auto('format').fit('max')
}

export type { SanityImageSource }
