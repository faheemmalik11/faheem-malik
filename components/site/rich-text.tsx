import { PortableText, type PortableTextComponents } from 'next-sanity'
import type { PortableTextBlock } from 'next-sanity'

import { Prose } from '@/components/primitives/prose'

// Authored content only needs the marks the editor can actually produce; everything
// else inherits the reading treatment from the Prose primitive.
const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => <h2 className="text-h3 font-medium text-ink">{children}</h2>,
    h3: ({ children }) => <h3 className="text-h3 font-medium text-ink">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="border-l border-line-strong pl-5 text-ink">{children}</blockquote>
    ),
  },
  marks: {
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
