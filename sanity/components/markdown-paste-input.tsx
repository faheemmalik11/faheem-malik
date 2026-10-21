import { htmlToPortableText, type DeserializerRule } from '@portabletext/html'
import { markdownToPortableText } from '@portabletext/markdown'
import { sanitySchemaToPortableTextSchema } from '@portabletext/sanity-bridge'
import type { InputProps, OnPasteFn, PortableTextInputProps } from 'sanity'

import { looksLikeMarkdown } from '../../lib/markdown'

const randomKey = () => Math.random().toString(36).slice(2, 14)

// Copied code on a rendered page arrives as <pre>, which the default HTML rules flatten
// into an ordinary paragraph. This keeps it a code block, with the language when the
// page marked it (`language-ts`, `lang-ts`).
const preformattedRule: DeserializerRule = {
  deserialize(el) {
    if (!(el instanceof HTMLElement) || el.tagName.toLowerCase() !== 'pre') return undefined
    const code = el.querySelector('code') ?? el
    const language = /(?:language|lang)-([\w+#-]+)/.exec(`${code.className} ${el.className}`)?.[1]
    return { _type: 'code', _key: randomKey(), language, code: (code.textContent ?? '').replace(/\n$/, '') }
  },
}

// The editor only parses markdown when the clipboard says `text/markdown`, which almost
// nothing sets. Text copied from an editor, a README or a chat arrives as plain text, so
// its `##`, `**` and fences would otherwise land literally. Prose copied from a rendered
// page carries none of the markers, so it still takes the normal paste path.
const onPaste: OnPasteFn = ({ event, schemaTypes }) => {
  const data = event.clipboardData
  if (!data) return undefined

  const schema = sanitySchemaToPortableTextSchema(schemaTypes.portableText)
  const canHoldCode = schema.blockObjects.some((type) => type.name === 'code')
  const text = data.getData('text/plain')
  const html = data.getData('text/html')

  if (text && looksLikeMarkdown(text)) {
    const insert = markdownToPortableText(text, { schema, keyGenerator: randomKey })
    return insert.length ? { insert } : undefined
  }

  if (canHoldCode && /<pre[\s>]/i.test(html)) {
    const insert = htmlToPortableText(html, { schema, keyGenerator: randomKey, rules: [preformattedRule] })
    return insert.length ? { insert } : undefined
  }

  return undefined
}

/**
 * Portable Text input that understands pasted markdown and copied code blocks. Typed
 * against the general input props because a field's `components.input` is; it is only
 * ever attached to Portable Text arrays.
 */
export function MarkdownPasteInput(props: InputProps) {
  const portableText = props as PortableTextInputProps
  return portableText.renderDefault({ ...portableText, onPaste })
}
