import Link from 'next/link'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'

const destinations = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'All projects' },
  { href: '/writing', label: 'All blogs' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'About me' },
]

/**
 * Shared by the route group's not-found and the root one, so an unknown URL and an
 * unknown slug produce the same page rather than one of them falling back to the
 * framework default.
 */
export function NotFoundContent() {
  return (
    <main id="main">
      <Section spacing="spacious">
        <Container width="wide">
          <p className="label">404</p>
          <h1 className="mt-5 max-w-[18ch] text-h1 font-medium text-ink">
            That page is not here.
          </h1>
          <p className="mt-6 max-w-reading text-lead text-ink-muted">
            The link may be old, or the page may have moved. The projects and the blogs are
            both still here.
          </p>
          <p className="mt-8 flex flex-wrap gap-x-7 gap-y-3">
            {destinations.map((destination) => (
              <Link
                key={destination.href}
                href={destination.href}
                className="meta underline decoration-line decoration-1 underline-offset-[0.25em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
              >
                {destination.label}
              </Link>
            ))}
          </p>
        </Container>
      </Section>
    </main>
  )
}
