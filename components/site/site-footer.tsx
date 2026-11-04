import Link from 'next/link'

import { Arrow } from '@/components/primitives/arrow'
import { Container } from '@/components/primitives/container'
import { BackToTop, LocalClock, MadeWith } from '@/components/site/footer-live'
import { CalendlyButton } from '@/components/site/calendly-button'
import { PlatformIcon } from '@/components/site/platform-icon'
import { socialLinkLabel } from '@/lib/social'
import type { SiteSettings } from '@/sanity/lib/types'

const pages = [
  { href: '/projects', label: 'Projects' },
  { href: '/writing', label: 'Blogs' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'About me' },
]

const availabilityCopy: Record<NonNullable<SiteSettings['availability']>, string> = {
  open: 'Open to work',
  freelance: 'Freelance only',
  booked: 'Fully booked',
  selective: 'Open to select projects',
}

/** The name as the floor of the page: bold sans, then the serif italic, cropped by the edge. */
function Wordmark({ name }: { name: string }) {
  const [first, ...rest] = name.split(' ')
  const letters = (text: string, offset: number, className: string) =>
    [...text].map((letter, i) => (
      <span key={i} className={`wordmark-letter ${className}`} style={{ '--i': offset + i } as React.CSSProperties}>
        {letter}
      </span>
    ))

  return (
    <div aria-hidden className="select-none overflow-hidden">
      <p className="wordmark settle whitespace-nowrap text-center text-[clamp(3.25rem,15.2vw,19rem)] leading-[0.78] tracking-[-0.045em] text-ink">
        {letters(first, 0, 'font-sans font-bold')}
        <span className="wordmark-space" />
        {letters(rest.join(' '), first.length, 'font-serif font-light italic')}
      </p>
    </div>
  )
}

export function SiteFooter({ identity }: { identity: SiteSettings }) {
  const links = identity.socialLinks ?? []
  const calendlyUrl = process.env.NEXT_PUBLIC_CALENDLY_URL
  const status = identity.availability ? availabilityCopy[identity.availability] : null

  return (
    <footer className="grain relative overflow-hidden border-t border-line bg-surface">
      <div aria-hidden className="ruler" />

      <Container width="wide" className="pt-14 lg:pt-24">
        <div className="grid grid-cols-4 gap-x-6 gap-y-14 lg:grid-cols-12 lg:gap-x-8">
          {/* The invitation: the one thing the page is for, said once, large. */}
          <div className="col-span-4 lg:col-span-7">
            <p className="label">Next</p>
            <p className="mt-5 max-w-[14ch] text-display font-medium text-ink">
              Let&apos;s build something{' '}
              <span className="font-serif font-light italic">that holds up.</span>
            </p>
            {identity.email ? (
              <a
                href={`mailto:${identity.email}`}
                className="group mt-8 inline-flex items-baseline gap-3 text-h2 font-medium text-ink underline decoration-line-strong decoration-2 underline-offset-[0.25em] transition-colors duration-200 hover:decoration-accent"
              >
                {identity.email}
                <Arrow direction="up-right" className="group-arrow text-accent" />
              </a>
            ) : null}
            {calendlyUrl ? (
              <p className="mt-6">
                <CalendlyButton url={calendlyUrl} className="btn" cue>
                  Book a call
                  <span className="sr-only"> (opens the scheduling page)</span>
                  <Arrow direction="up-right" />
                </CalendlyButton>
              </p>
            ) : null}
          </div>

          {/* A small window onto the person: where, when, and whether they are around. */}
          <div className="col-span-4 lg:col-span-5">
            <div className="crop [--crop-gap:6px]">
              <div className="overflow-hidden rounded-md border border-line-strong bg-white shadow-[0_24px_60px_-28px_rgba(26,25,23,0.28),0_2px_6px_-2px_rgba(26,25,23,0.08)]">
                <div className="flex items-center gap-3 border-b border-line bg-paper/70 px-4 py-3">
                  <span aria-hidden className="flex gap-1.5">
                    <span className="size-[9px] rounded-full bg-line-strong" />
                    <span className="size-[9px] rounded-full bg-line-strong" />
                    <span className="size-[9px] rounded-full bg-line-strong" />
                  </span>
                  <span className="font-mono text-caption text-ink">whoami</span>
                  {status ? (
                    <span className="ml-auto flex items-center gap-1.5 font-mono text-caption uppercase tracking-label text-positive">
                      <span aria-hidden className="size-1.5 rounded-full bg-positive" />
                      {status}
                    </span>
                  ) : null}
                </div>
                <dl className="divide-y divide-line">
                  <div className="flex items-baseline justify-between gap-6 px-4 py-4">
                    <dt className="label">Local time</dt>
                    <dd className="flex flex-col items-end gap-1">
                      <LocalClock />
                    </dd>
                  </div>
                  {identity.location ? (
                    <div className="flex items-baseline justify-between gap-6 px-4 py-4">
                      <dt className="label">Based in</dt>
                      <dd className="text-small font-medium text-ink">{identity.location}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            </div>
          </div>

          <nav aria-label="Footer" className="col-span-4 lg:col-span-5">
            <p className="label">Go to</p>
            <ul className="mt-4 border-t border-line">
              {pages.map((page, i) => (
                <li key={page.href} className="border-b border-line">
                  <Link
                    href={page.href}
                    className="group -mx-3 flex items-baseline gap-5 rounded-[3px] px-3 py-3.5 transition-colors duration-150 hover:bg-paper"
                  >
                    <span className="font-mono text-caption tabular-nums text-ink-subtle">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-h3 font-medium text-ink">{page.label}</span>
                    <Arrow className="group-arrow ml-auto self-center text-ink-subtle transition-colors group-hover:text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {links.length ? (
            <div className="col-span-4 lg:col-span-5 lg:col-start-8">
              <p className="label">Find me</p>
              <ul className="mt-4 border-t border-line">
                {links.map((link) => (
                  <li key={link.url} className="border-b border-line">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group -mx-3 flex items-center gap-4 rounded-[3px] px-3 py-3.5 transition-colors duration-150 hover:bg-paper"
                    >
                      <PlatformIcon platform={link.platform} className="size-4 shrink-0 text-ink" />
                      <span className="text-h3 font-medium text-ink">{socialLinkLabel(link)}</span>
                      <Arrow direction="up-right" className="group-arrow ml-auto text-ink-subtle transition-colors group-hover:text-accent" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-line pt-6 lg:mt-24">
          <p className="meta">© {new Date().getFullYear()} {identity.name}</p>
          <MadeWith />
          <BackToTop />
        </div>
      </Container>

      <div className="mt-10 lg:mt-14">
        <Wordmark name={identity.name} />
      </div>
    </footer>
  )
}
