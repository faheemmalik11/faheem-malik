import type { CSSProperties } from 'react'

export function ServiceIcon({ url, className = '' }: { url: string | null; className?: string }) {
  if (!url) return null
  const mask = `url("${url}") center / 1.5rem 1.5rem no-repeat`
  return (
    <span
      aria-hidden
      className={`grid size-12 place-items-center rounded-[4px] border border-line-strong bg-paper ${className}`.trim()}
    >
      <span className="size-6 bg-ink" style={{ mask, WebkitMask: mask } as CSSProperties} />
    </span>
  )
}
