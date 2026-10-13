import Link from 'next/link'

import { Container } from '@/components/primitives/container'
import type { SiteSettings } from '@/sanity/lib/types'

const platformLabels: Record<string, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  medium: 'Medium',
  twitter: 'X',
  upwork: 'Upwork',
  dribbble: 'Dribbble',
  behance: 'Behance',
  youtube: 'YouTube',
  email: 'Email',
}

const pages = [
  { href: '/projects', label: 'Work' },
  { href: '/writing', label: 'Writing' },
  { href: '/about', label: 'About' },
]

export function SiteFooter({ identity }: { identity: SiteSettings }) {
  const links = identity.socialLinks ?? []

  return (
    <footer className="border-t border-line bg-surface py-12 lg:py-16">
      <Container width="wide">
        <div className="grid grid-cols-4 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="col-span-4 lg:col-span-5">
            <p className="text-h3 font-medium text-ink">{identity.name}</p>
            {identity.email ? (
              <p className="mt-3">
                <a className="link text-body" href={`mailto:${identity.email}`}>
                  {identity.email}
                </a>
              </p>
            ) : null}
          </div>

          <nav aria-label="Footer" className="col-span-2 lg:col-span-3 lg:col-start-7">
            <p className="label">Pages</p>
            <ul className="mt-4 space-y-2">
              {pages.map((page) => (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    className="text-small text-ink-muted transition-colors duration-150 hover:text-ink"
                  >
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {links.length ? (
            <div className="col-span-2 lg:col-span-3">
              <p className="label">Elsewhere</p>
              <ul className="mt-4 space-y-2">
                {links.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-small text-ink-muted transition-colors duration-150 hover:text-ink"
                    >
                      {link.label ?? platformLabels[link.platform] ?? link.platform}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </Container>
    </footer>
  )
}
