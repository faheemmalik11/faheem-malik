import type { PortableTextBlock } from 'next-sanity'

/** The words of a post body, headings and paragraphs only: code and embeds are not read aloud. */
export function bodyWords(body: PortableTextBlock[] | undefined): number {
  return (body ?? [])
    .filter((block) => block._type === 'block')
    .map((block) =>
      ((block.children ?? []) as Array<{ text?: string }>).map((child) => child.text ?? '').join(' '),
    )
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length
}

export const wordsIn = (text: string) => text.split(/\s+/).filter(Boolean).length

const WORDS_PER_MINUTE = 220

export const readingMinutes = (words: number) => Math.max(1, Math.round(words / WORDS_PER_MINUTE))
