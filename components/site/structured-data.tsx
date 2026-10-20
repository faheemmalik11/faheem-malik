/**
 * JSON-LD for the pages where it genuinely helps a search engine understand the page.
 * Values come from real content; nothing is asserted that the content does not contain.
 */
export function StructuredData({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Escaping `<` keeps any authored "</script>" from closing the tag early; JSON
      // parsers read < back as the same character.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

/** Drops empty values so the graph never carries blank or invented fields. */
export function compact<T extends Record<string, unknown>>(input: T): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(input).filter(([, value]) => {
      if (value === undefined || value === null || value === '') return false
      if (Array.isArray(value) && value.length === 0) return false
      return true
    }),
  )
}
