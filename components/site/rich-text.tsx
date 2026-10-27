import Image from 'next/image'
import { PortableText, type PortableTextComponents } from 'next-sanity'
import type { PortableTextBlock } from 'next-sanity'

import { Prose } from '@/components/primitives/prose'
import { CodeBlock } from '@/components/site/code-block'
import { ProjectVideo, resolveVideoSource } from '@/components/site/project-video'
import type { VideoMedia } from '@/sanity/lib/types'

type InlineImage = { asset?: { _ref?: string }; alt?: string }

// Sanity encodes an image's intrinsic size in its asset id (image-<hash>-<w>x<h>-<ext>),
// which lets next/image reserve the right space without an extra asset lookup.
function dimensionsFromRef(ref: string | undefined) {
  const match = ref?.match(/^image-[a-zA-Z0-9]+-(\d+)x(\d+)-[a-z]+$/)
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null
}

/**
 * An image placed inside authored text. A missing or malformed asset reference renders
 * nothing rather than a broken image. Without author-supplied alt text the image is
 * treated as decorative instead of being given an invented description.
 */
async function RichTextImage({ value }: { value: InlineImage }) {
  const dimensions = dimensionsFromRef(value.asset?._ref)
  if (!dimensions) return null

  // Imported lazily: the image builder asserts Sanity environment variables at load,
  // and fixture-backed pages render rich text without them.
  const { urlForImage } = await import('@/sanity/lib/image')
  const url = urlForImage(value)?.width(1400).url()
  if (!url) return null

  return (
    <Image
      src={url}
      alt={value.alt?.trim() ?? ''}
      width={dimensions.width}
      height={dimensions.height}
      sizes="(min-width: 640px) 36rem, 100vw"
      className="h-auto w-full rounded-sm border border-line"
    />
  )
}

/**
 * A video placed between paragraphs. YouTube and Vimeo links play in the page; an invalid or
 * empty one renders nothing rather than a broken frame.
 */
async function RichTextVideo({ value }: { value: VideoMedia }) {
  const source = resolveVideoSource(value)
  if (!source) return null

  let posterUrl: string | null = null
  if (source.kind === 'file' && value.thumbnail) {
    const { urlForImage } = await import('@/sanity/lib/image')
    posterUrl = urlForImage(value.thumbnail)?.width(1400).url() ?? null
  }

  return (
    <div className="my-10">
      <ProjectVideo source={source} caption={value.caption} projectTitle="Embedded" posterUrl={posterUrl} />
    </div>
  )
}

// Authored content only needs the marks the editor can actually produce; everything
// else inherits the reading treatment from the Prose primitive.
const components: PortableTextComponents = {
  types: {
    image: RichTextImage,
    code: CodeBlock,
    videoMedia: RichTextVideo,
  },
  block: {
    // The page title is the only h1, so a pasted top-level heading steps down a level.
    h1: ({ children }) => <h2 className="text-h3 font-medium text-ink">{children}</h2>,
    h2: ({ children }) => <h2 className="text-h3 font-medium text-ink">{children}</h2>,
    h3: ({ children }) => <h3 className="text-lead font-medium text-ink">{children}</h3>,
    h4: ({ children }) => <h4 className="font-medium text-ink">{children}</h4>,
    blockquote: ({ children }) => (
      <blockquote className="border-l border-line-strong pl-5 text-ink">{children}</blockquote>
    ),
  },
  marks: {
    code: ({ children }) => <code>{children}</code>,
    'strike-through': ({ children }) => <s>{children}</s>,
    link: ({ children, value }) => (
      <a
        href={value?.href}
        className="link"
        rel={value?.href?.startsWith('http') ? 'noreferrer' : undefined}
        target={value?.href?.startsWith('http') ? '_blank' : undefined}
      >
        {children}
      </a>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-2 pl-5">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-2 pl-5">{children}</ol>,
  },
  listItem: {
    bullet: ({ children }) => <li className="pl-1">{children}</li>,
    number: ({ children }) => <li className="pl-1">{children}</li>,
  },
}

export function RichText({
  value,
  className = '',
}: {
  value?: PortableTextBlock[]
  className?: string
}) {
  if (!value?.length) return null
  return (
    <Prose className={className}>
      <PortableText value={value} components={components} />
    </Prose>
  )
}
