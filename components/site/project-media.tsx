import Image from 'next/image'
import type { ReactNode } from 'react'

/**
 * An opaque product window. Interior is white so a screenshot separates from the warm
 * paper behind it, with a firm edge rather than a soft one. `relative` matters: media
 * that positions itself absolutely is contained here rather than escaping the plate.
 */
export function Plate({
  children,
  className = '',
  bleedOnMobile = false,
}: {
  children: ReactNode
  className?: string
  bleedOnMobile?: boolean
}) {
  const edges = bleedOnMobile ? 'max-lg:rounded-none max-lg:border-x-0' : ''
  return (
    <div
      className={`relative overflow-hidden rounded-md border border-line-strong bg-white shadow-[0_12px_32px_-8px_rgba(26,25,23,0.14)] ${edges} ${className}`.trim()}
    >
      {children}
    </div>
  )
}

export function CoverImage({
  url,
  title,
  sizes,
  ratio = 'aspect-[16/10]',
  priority = false,
}: {
  url: string
  title: string
  sizes: string
  ratio?: string
  priority?: boolean
}) {
  return (
    <div className={`relative ${ratio}`}>
      <Image src={url} alt={title} fill sizes={sizes} className="object-cover" priority={priority} />
    </div>
  )
}

/** Nothing to show: a quiet surface rather than a broken image or an empty box. */
export function MediaFallback({ ratio = 'aspect-[16/10]' }: { ratio?: string }) {
  return <div aria-hidden className={`${ratio} bg-surface-strong`} />
}
