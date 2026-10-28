import Link from 'next/link'

import { Container } from '@/components/primitives/container'
import { BrandMark } from '@/components/site/brand-mark'
import { NavLinks } from '@/components/site/nav-links'

// Three destinations is few enough to show them all at every width, so there is no
// menu to open: no hamburger, no overlay. Wayfinding only — no contact CTA lives up here.
export function SiteHeader({ name }: { name: string }) {
  return (
    <header className="relative z-20 py-6 lg:py-8">
      <Container width="wide">
        <nav aria-label="Primary" className="flex items-center justify-between gap-6">
          <Link
            href="/"
            className="group text-[15px] font-medium tracking-tight text-ink transition-colors duration-150 hover:text-accent lg:text-base"
          >
            <BrandMark />
            {name}
          </Link>

          <NavLinks />
        </nav>
      </Container>
    </header>
  )
}
