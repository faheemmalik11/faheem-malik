// The site does not use em dashes. Authored copy is written without them; this catches
// what arrives later from content (pasted text, imported posts) before it reaches the
// page. A dash between numbers reads as a range, at the start of a line it is an
// attribution, anywhere else it becomes a comma.
const EM_DASH = /—/

export function withoutEmDash(text: string): string {
  if (!EM_DASH.test(text)) return text
  return text
    .replace(/(\d)\s*—\s*(\d)/g, '$1 to $2')
    .replace(/(^|\n)\s*—\s*/g, '$1')
    .replace(/\s*—\s*([.,;:!?)]|$)/g, '$1')
    .replace(/\s*—\s*/g, ', ')
    .replace(/,\s*,/g, ',')
}

// Code is quoted verbatim, and identifiers or URLs never carry typography.
const VERBATIM_KEYS = new Set(['code', '_type', '_key', '_ref', '_id', 'current', 'href', 'url'])

/** Applies `withoutEmDash` to every string in a fetched content tree. */
export function stripEmDashes<T>(value: T): T {
  if (typeof value === 'string') return withoutEmDash(value) as T
  if (Array.isArray(value)) return value.map(stripEmDashes) as T
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(value)) {
      out[key] = VERBATIM_KEYS.has(key) ? item : stripEmDashes(item)
    }
    return out as T
  }
  return value
}
