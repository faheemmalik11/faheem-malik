'use client'

import Image from 'next/image'
import { useState } from 'react'

export function CoverImage({
  url,
  alt,
  sizes,
  ratio = 'aspect-[16/10]',
  priority = false,
}: {
  url: string
  alt: string
  sizes: string
  ratio?: string
  priority?: boolean
}) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  return (
    <div className={`relative bg-surface-strong ${ratio} ${loaded || failed ? '' : 'animate-pulse motion-reduce:animate-none'}`}>
      {failed ? (
        <p className="absolute inset-0 grid place-items-center p-6 text-center text-small text-ink-muted">{alt}</p>
      ) : (
        <Image
          ref={(image) => {
            if (image?.complete && image.naturalWidth) setLoaded(true)
          }}
          src={url}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  )
}
