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
    const observeAll = () => document.querySelectorAll('[data-cue]').forEach((element) => observer.observe(element))

    observeAll()
    const watchLateButtons = new MutationObserver(observeAll)
    watchLateButtons.observe(document.body, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      watchLateButtons.disconnect()
    }
  }, [pathname])

  return null
}
