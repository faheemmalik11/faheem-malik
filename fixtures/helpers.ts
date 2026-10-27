import type { PortableTextBlock } from 'next-sanity'

import type { SanityImage } from '@/sanity/lib/types'

// Small authoring helpers for the development fixtures. Not a data-access layer —
// these only reduce the boilerplate of writing Portable Text and image references
// by hand.

/** Builds a single Portable Text paragraph. */
export function paragraph(key: string, text: string): PortableTextBlock {
  return {
    _type: 'block',
    _key: key,
    style: 'normal',
    markDefs: [],
    children: [{ _type: 'span', _key: `${key}s`, text, marks: [] }],
  }
}

/**
 * A structurally valid Sanity image reference for fixture use.
 *
 * IMPORTANT: these references are fictional. They are shaped correctly so that
 * `urlForImage()` builds a URL instead of throwing, but no such asset exists in any
 * dataset, so the resulting cdn.sanity.io URL returns 404.
 *
 * A reference is the only representation the image URL builder accepts — a plain URL
 * or an `{ asset: { url } }` stub makes it throw — so a required cover image cannot be
 * expressed any other way without uploading real assets. See fixtures/README.md.
 */
export function devImage(label: string, dimensions = '1600x900'): SanityImage {
  const id = `devfixture${label.replace(/[^a-z0-9]/gi, '')}`.padEnd(32, '0')
  return {
    _type: 'image',
    asset: { _type: 'reference', _ref: `image-${id}-${dimensions}-png` },
  }
}

/** A video placed between paragraphs, shaped like the `videoMedia` block the post body accepts. */
export function videoBlock(key: string, embedUrl: string, caption?: string): PortableTextBlock {
  return { _type: 'videoMedia', _key: key, videoType: 'embed', embedUrl, caption } as unknown as PortableTextBlock
}
