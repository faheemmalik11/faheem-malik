import type { ReactNode } from 'react'

// Common editorial aspect ratios. `auto` lets the content set its own height, which
// matters for portrait screenshots and varied project media.
const ratios = {
  wide: 'aspect-[16/9]',
  photo: 'aspect-[4/3]',
  portrait: 'aspect-[3/4]',
  square: 'aspect-square',
  auto: '',
} as const

type MediaFrameProps = {
  children: ReactNode
  ratio?: keyof typeof ratios
  className?: string
}

/**
 * A quiet container for images and video: clips the content, holds its shape while it
 * loads so the layout does not shift, and adds a single hairline rather than a shadow.
 */
export function MediaFrame({ children, ratio = 'wide', className = '' }: MediaFrameProps) {
  return (
    <figure
      className={`relative overflow-hidden rounded-sm border border-line bg-surface ${ratios[ratio]} ${className}`.trim()}
    >
      {children}
    </figure>
  )
}
