'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Articles live under /posts but belong to the Writing destination.
const links = [
  { href: '/projects', label: 'Work', match: ['/projects'] },
  { href: '/writing', label: 'Writing', match: ['/writing', '/posts'] },
  { href: '/about', label: 'About', match: ['/about'] },
]

/**
 * The only client part of the header: knowing the current route is what marks a link as
 * the one you are in. The links themselves are ordinary anchors either way.
 */
export function NavLinks() {
  const pathname = usePathname()

  return (
    <ul className="flex items-baseline gap-5 sm:gap-7">
      {links.map((link) => {
        const current = link.match.some((path) => pathname === path || pathname.startsWith(`${path}/`))
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={current ? 'page' : undefined}
              className="group relative inline-block py-1 text-[14px] text-ink-muted transition-colors duration-150 hover:text-ink active:text-accent aria-[current=page]:text-ink lg:text-[15px]"
            >
              {link.label}
              {/*
                Draws in from the left and leaves to the right, so the line reads as
                passing through rather than blinking. Scale, not width: no layout cost.
                The current page keeps it, in a quieter tone.
              */}
              <span
                aria-hidden
                className={`absolute inset-x-0 bottom-0 h-px transition-[scale,background-color] duration-300 ease-(--ease-out) ${
                  current
                    ? 'bg-ink-subtle group-hover:bg-accent'
                    : 'origin-right scale-x-0 bg-accent group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100'
                }`}
              />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
