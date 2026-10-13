import Link from 'next/link'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'

export default function NotFound() {
  return (
    <main id="main">
      <Section spacing="spacious">
        <Container width="wide">
          <p className="label">404</p>
          <h1 className="mt-5 max-w-[18ch] text-h1 font-medium text-ink">
            That page is not here.
          </h1>
          <p className="mt-6 max-w-reading text-lead text-ink-muted">
            The link may be old, or the piece may have moved.
          </p>
          <p className="mt-8 flex flex-wrap gap-x-7 gap-y-2">
            {[
              { href: '/', label: 'Home' },
              { href: '/projects', label: 'Work' },
              { href: '/writing', label: 'Writing' },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="meta underline decoration-line decoration-1 underline-offset-[0.25em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
              >
                {link.label}
              </Link>
            ))}
          </p>
        </Container>
      </Section>
    </main>
  )
}
