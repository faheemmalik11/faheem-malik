'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Blog posts live under /posts but belong to the Blogs link.
const links = [
  { href: '/projects', label: 'Projects', match: ['/projects'] },
  { href: '/writing', label: 'Blogs', match: ['/writing', '/posts'] },
  { href: '/services', label: 'Services', match: ['/services'] },
  { href: '/about', label: 'About me', match: ['/about'] },
]

/**
 * The only client part of the header: knowing the current route is what marks a link as
 * the one you are in. The links themselves are ordinary anchors either way.
 */
export function NavLinks() {
  const pathname = usePathname()

  return (
    <ul className="-mx-2 flex items-center gap-0.5 sm:gap-1.5">
      {links.map((link) => {
        const current = link.match.some((path) => pathname === path || pathname.startsWith(`${path}/`))
        return (
          <li key={link.href}>
            {/*
              The same soft tinted fill the rows and the section bar use: a trigger answers
              hover with a tint, and the page you are in keeps it.
            */}
            <Link
              href={link.href}
              aria-current={current ? 'page' : undefined}
              className="inline-block rounded-[3px] px-2.5 py-1.5 text-small text-ink-muted transition-colors duration-150 hover:bg-surface hover:text-ink active:text-accent aria-[current=page]:bg-surface aria-[current=page]:text-ink"
            >
              {link.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
