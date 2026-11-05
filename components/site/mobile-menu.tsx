'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useState, type ReactNode } from 'react'

import { isCurrentLink, navLinks } from '@/components/site/nav-links'

export function MobileMenu({ children }: { children?: ReactNode }) {
  const pathname = usePathname()
  const panel = useId()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open])

  return (
    <div className="sm:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => setOpen((value) => !value)}
        className="btn btn-quiet min-h-11"
      >
        <span aria-hidden className="flex w-4 flex-col gap-[5px]">
          <span className={`h-px bg-current transition-transform duration-200 ${open ? 'translate-y-[3px] rotate-45' : ''}`} />
          <span className={`h-px bg-current transition-transform duration-200 ${open ? '-translate-y-[3px] -rotate-45' : ''}`} />
        </span>
        {open ? 'Close' : 'Menu'}
      </button>

      <div
        id={panel}
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-line-strong bg-paper px-4 pb-6 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.25)]"
      >
        <ul>
          {navLinks.map((link) => (
            <li key={link.href} className="border-b border-line">
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={isCurrentLink(pathname, link.match) ? 'page' : undefined}
                className="flex min-h-14 items-center justify-between text-lead text-ink-muted aria-[current=page]:text-ink"
              >
                {link.label}
                {isCurrentLink(pathname, link.match) ? (
                  <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
        {children ? <div className="mt-5 flex flex-wrap gap-3">{children}</div> : null}
      </div>
    </div>
  )
}
