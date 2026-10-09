import type { ReactNode } from 'react'

type ProseProps = {
  children: ReactNode
  className?: string
}

/**
 * Long-form reading treatment for project stories and articles: a comfortable measure
 * plus the paragraph rhythm defined by the `prose-editorial` utility, so authored
 * content needs no per-element classes.
 */
export function Prose({ children, className = '' }: ProseProps) {
  return <div className={`prose-editorial max-w-reading ${className}`.trim()}>{children}</div>
}
