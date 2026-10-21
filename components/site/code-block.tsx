import { bundledLanguages, codeToHtml, type BundledLanguage } from 'shiki'

export type CodeValue = { language?: string; code?: string }

// Authors write the names they know; these are the common ones Shiki spells differently.
const aliases: Record<string, string> = { sh: 'bash', shell: 'bash', zsh: 'bash', console: 'bash', yml: 'yaml' }

function resolveLanguage(language?: string): BundledLanguage | null {
  const name = language?.trim().toLowerCase()
  if (!name) return null
  const resolved = aliases[name] ?? name
  return resolved in bundledLanguages ? (resolved as BundledLanguage) : null
}

/**
 * A code block from authored content, highlighted on the server so it ships as plain
 * markup. An unknown or missing language still renders, just without colour.
 */
export async function CodeBlock({ value }: { value: CodeValue }) {
  const code = value.code?.replace(/\n+$/, '')
  if (!code) return null

  const language = resolveLanguage(value.language)
  const html = language ? await codeToHtml(code, { lang: language, theme: 'github-light' }) : null

  return (
    <figure className="code-block">
      {value.language ? <figcaption className="code-block-label">{value.language}</figcaption> : null}
      {html ? (
        // Shiki escapes the source; the markup is generated here, not authored.
        <div dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre>
          <code>{code}</code>
        </pre>
      )}
    </figure>
  )
}
