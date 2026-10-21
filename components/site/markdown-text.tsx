import { Fragment, type ReactNode } from 'react'
import { markdownToPortableText } from '@portabletext/markdown'
import { PortableText, type PortableTextComponents } from 'next-sanity'

import { looksLikeMarkdown } from '@/lib/markdown'

// Short fields (excerpts, descriptions, quotes) sit inside an element the page already
// styles, so only inline formatting is rendered. Block structure flattens to lines.
const inline: PortableTextComponents = {
  block: ({ children }: { children?: ReactNode }) => <>{children}</>,
  list: ({ children }) => <>{children}</>,
  listItem: ({ children }) => (
    <>
      <span aria-hidden>• </span>
      {children}
    </>
  ),
  marks: {
    code: ({ children }) => (
      <code className="rounded-[3px] border border-line bg-surface px-1 font-mono text-[0.875em] text-ink">
        {children}
      </code>
    ),
    strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
    'strike-through': ({ children }) => <s>{children}</s>,
    link: ({ children, value }) => (
      <a href={value?.href} className="link" rel="noreferrer" target="_blank">
        {children}
      </a>
    ),
  },
  types: {
    code: ({ value }: { value: { code?: string } }) => (
      <code className="font-mono text-[0.875em] text-ink">{value.code}</code>
    ),
  },
}

/** Renders a plain-text field, honouring any markdown it was written in. */
export function MarkdownText({ text }: { text?: string | null }) {
  if (!text) return null
  if (!looksLikeMarkdown(text)) return text

  const blocks = markdownToPortableText(text)
  const isListItem = (index: number) => Boolean(blocks[index] && 'listItem' in blocks[index])
  return blocks.map((block, index) => (
    <Fragment key={block._key}>
      {index > 0 ? <br /> : null}
      {index > 0 && !(isListItem(index) && isListItem(index - 1)) ? <br /> : null}
      <PortableText value={block} components={inline} />
    </Fragment>
  ))
}
