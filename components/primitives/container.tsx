import type { ReactNode } from 'react'

// Width options, named for intent. `reading` and `text` are reading measures; `wide`
// exists for visual moments that should escape the reading column.
const widths = {
  reading: 'max-w-reading',
  text: 'max-w-text',
  default: 'max-w-default',
  wide: 'max-w-wide',
  full: 'max-w-none',
} as const

type ContainerProps = {
  children: ReactNode
  width?: keyof typeof widths
  className?: string
}

/**
 * Horizontal page frame: applies the responsive gutter and centres content at the
 * chosen measure. Sections compose this rather than setting their own padding, so
 * every page edge lines up.
 */
export function Container({ children, width = 'default', className = '' }: ContainerProps) {
  return (
    <div className={`mx-auto w-full px-(--gutter) ${widths[width]} ${className}`.trim()}>
      {children}
    </div>
  )
}
