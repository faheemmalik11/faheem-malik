'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export const navLinks = [
  { href: '/projects', label: 'Projects', match: ['/projects'] },
  { href: '/blog', label: 'Blogs', match: ['/blog', '/posts'] },
  { href: '/talks', label: 'Talks', match: ['/talks'] },
  { href: '/services', label: 'Services', match: ['/services'] },
  { href: '/about', label: 'About me', match: ['/about'] },
]

export function isCurrentLink(pathname: string, match: string[]) {
  return match.some((path) => pathname === path || pathname.startsWith(`${path}/`))
}

export function NavLinks() {
  const pathname = usePathname()

  return (
    <ul className="-mx-2 flex items-center gap-1.5 max-sm:hidden">
      {navLinks.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            aria-current={isCurrentLink(pathname, link.match) ? 'page' : undefined}
            className="inline-block rounded-[3px] px-2.5 py-1.5 text-small text-ink-muted transition-colors duration-150 hover:bg-surface hover:text-ink active:text-accent aria-[current=page]:bg-surface aria-[current=page]:text-ink"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}
