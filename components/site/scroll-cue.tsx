'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

export function ScrollCue() {
  const pathname = usePathname()

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) entry.target.setAttribute('data-cued', '')
          else entry.target.removeAttribute('data-cued')
        }
      },
      { threshold: 1, rootMargin: '0px 0px -15% 0px' },
    )
    document.querySelectorAll('[data-cue]').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [pathname])

  return null
}
