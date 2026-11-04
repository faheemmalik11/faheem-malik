import Link from 'next/link'

import { Arrow } from '@/components/primitives/arrow'
import { Container } from '@/components/primitives/container'
import { BackToTop } from '@/components/site/back-to-top'
import { CalendlyButton } from '@/components/site/calendly-button'
import { PlatformIcon } from '@/components/site/platform-icon'
import { SkillMark } from '@/components/site/skill-mark'
import { socialLinkLabel } from '@/lib/social'
import type { SiteSettings } from '@/sanity/lib/types'

// Line icons from Lucide (ISC), one per page.
const pages = [
  {
    href: '/projects',
    label: 'Projects',
    svg: '<rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" />',
  },
  {
    href: '/writing',
    label: 'Blogs',
    svg: '<path d="M12 20h9" /><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z" />',
  },
  {
    href: '/services',
    label: 'Services',
    svg: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />',
  },
  {
    href: '/about',
    label: 'About me',
    svg: '<circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" />',
  },
]

const availabilityCopy: Record<NonNullable<SiteSettings['availability']>, string> = {
  open: 'Open to work',
  freelance: 'Freelance only',
  booked: 'Fully booked',
  selective: 'Open to select projects',
}

export function SiteFooter({ identity }: { identity: SiteSettings }) {
  const links = identity.socialLinks ?? []
  const calendlyUrl = process.env.NEXT_PUBLIC_CALENDLY_URL
  const status = identity.availability ? availabilityCopy[identity.availability] : null

  return (
    <footer className="grain relative overflow-hidden border-t border-line bg-surface py-12 lg:py-16">
      {/* A halftone of dots gathering in the corner, the way Hex fills its diagrams. */}
      <div aria-hidden className="footer-dots" />

      <Container width="wide" className="relative">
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
            {calendlyUrl ? (
              <p className="mt-6">
                <CalendlyButton url={calendlyUrl} className="btn btn-quiet" cue>
                  Book a call
                  <span className="sr-only"> (opens the scheduling page)</span>
                  <Arrow direction="up-right" />
                </CalendlyButton>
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
                    className="group inline-flex items-center gap-3 text-small text-ink-muted transition-colors duration-150 hover:text-ink"
                  >
                    <SkillMark icon={{ kind: 'line', svg: page.svg }} className="size-4 shrink-0 text-ink" />
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {links.length ? (
            <div className="col-span-2 lg:col-span-3">
              <p className="label">Find me</p>
              <ul className="mt-4 space-y-2">
                {links.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-3 text-small text-ink-muted transition-colors duration-150 hover:text-ink"
                    >
                      <PlatformIcon platform={link.platform} className="size-4 shrink-0 text-ink" />
                      {socialLinkLabel(link)}
                      <Arrow direction="up-right" className="group-arrow text-ink-subtle" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-line pt-5">
          <p className="meta flex flex-wrap items-center gap-x-5 gap-y-1">
            {status ? (
              <span className="flex items-center gap-2 text-positive">
                <span aria-hidden className="size-1.5 rounded-full bg-positive" />
                {status}
              </span>
            ) : null}
            {identity.location ? <span>Based in {identity.location}</span> : null}
          </p>
          <BackToTop />
        </div>
      </Container>
    </footer>
  )
}
