'use client'

import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'

/**
 * A card whose visual is itself interactive: single clicks belong to the visual, a double
 * click opens the project. The title beside it stays the ordinary, keyboard-reachable link.
 */
export function OpenOnDoubleClick({ href, children }: { href: string; children: ReactNode }) {
  const router = useRouter()
  return (
    <div className="cursor-pointer" onDoubleClick={() => router.push(href)} title="Double-click to open the case study">
      {children}
    </div>
  )
}
