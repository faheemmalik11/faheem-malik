// Markers that only appear when text was written as markdown. Kept specific so ordinary
// prose (a hyphen, an asterisk, a number followed by a full stop) is left alone.
const markdownSignals = [
  /^(```|~~~)/m,
  /^#{1,6}\s+\S/m,
  /\*\*[^*\n]+\*\*/,
  /(^|[\s(])_[^_\n]+_(?=[\s).,;:!?]|$)/,
  /`[^`\n]+`/,
  /\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)/,
  /^\s*(?:[-*+]|\d+\.)\s+\S.*\n\s*(?:[-*+]|\d+\.)\s+\S/m,
]

export const looksLikeMarkdown = (text: string) => markdownSignals.some((signal) => signal.test(text))
