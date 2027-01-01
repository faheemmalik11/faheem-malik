import Link from 'next/link'

import { Container } from '@/components/primitives/container'
import { Arrow } from '@/components/primitives/arrow'
import { BrandMark } from '@/components/site/brand-mark'
import { CalendlyButton } from '@/components/site/calendly-button'
import { ThemeToggle } from '@/components/site/theme-toggle'
import { MobileMenu } from '@/components/site/mobile-menu'
import { NavLinks } from '@/components/site/nav-links'

export function SiteHeader({ name }: { name: string }) {
  const calendlyUrl = process.env.NEXT_PUBLIC_CALENDLY_URL

  return (
    <header className="relative z-20 py-4 sm:py-6 lg:py-8">
      <Container width="wide">
        <nav aria-label="Primary" className="flex items-center justify-between gap-6">
          <Link
            href="/"
            className="group text-small font-medium tracking-tight text-ink transition-colors duration-150 hover:text-accent lg:text-body"
          >
            <BrandMark name={name} />
          </Link>

          <div className="flex items-center gap-5 sm:gap-7">
            <NavLinks />
            <ThemeToggle className="btn btn-quiet max-lg:hidden" />
            {calendlyUrl ? (
              <CalendlyButton url={calendlyUrl} className="btn btn-quiet book-repeat max-lg:hidden">
                Book a call
                <span className="sr-only"> (opens the scheduling page)</span>
                <Arrow direction="up-right" />
              </CalendlyButton>
            ) : null}
            <MobileMenu>
              {calendlyUrl ? (
                <CalendlyButton url={calendlyUrl} className="btn">
                  Book a call
                  <span className="sr-only"> (opens the scheduling page)</span>
                </CalendlyButton>
              ) : null}
              <ThemeToggle className="btn btn-quiet" />
            </MobileMenu>
          </div>
        </nav>
      </Container>
    </header>
  )
}
