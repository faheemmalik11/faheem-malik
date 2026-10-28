import Link from 'next/link'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ReturnLink } from '@/components/site/return-link'
import { ServiceCta } from '@/components/site/service-cta'
import { ServiceIcon } from '@/components/site/service-icon'
import { MarkdownText } from '@/components/site/markdown-text'
import { Arrow } from '@/components/primitives/arrow'
import { getIdentity } from '@/lib/dev-content'
import { buildMetadata } from '@/lib/seo'
import { getServiceEntries } from '@/lib/services'

export async function generateMetadata() {
  const identity = await getIdentity()
  return buildMetadata(
    {
      path: '/services',
      title: 'Services',
      description: 'Full-stack, backend, AI and architecture work for teams that need software built well.',
    },
    identity,
  )
}

export default async function ServicesPage() {
  const services = await getServiceEntries()

  return (
    <main id="main">
      <Section spacing="none" as="header" className="pt-8 pb-8 lg:pt-8 lg:pb-9">
        <Container width="wide">
          <ReturnLink href="/" label="Home" />
          <div className="mt-7 lg:max-w-[calc(10/12*100%)]">
            <h1 className="max-w-[20ch] text-display font-medium text-ink">
              How I can{' '}
              <span className="font-serif font-light italic">help your business.</span>
            </h1>
            <p className="mt-4 max-w-reading text-lead text-ink-muted">
              Pick the kind of work you need. Each page explains the problems I solve and how I fix them.
            </p>
          </div>
        </Container>
      </Section>

      <Section tone="surface" spacing="none" className="py-(--space-section-compact)">
        <Container width="wide">
          {services.length ? (
            <ul className="grid border-t border-l border-line-strong sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <li key={service.slug} className="border-r border-b border-line-strong">
                  <Link
                    href={`/services/${service.slug}`}
                    className="group relative isolate flex h-full flex-col p-6 focus-visible:-outline-offset-4 sm:p-7"
                  >
                    <span
                      aria-hidden
                      className="absolute inset-0 -z-10 bg-paper opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                    />
                    <ServiceIcon url={service.iconUrl} />
                    <h2 className={`${service.iconUrl ? 'mt-8' : ''} text-h3 font-medium text-ink`}>{service.title}</h2>
                    {service.description ? (
                      <p className="mt-3 line-clamp-3 text-small text-ink-muted">
                        <MarkdownText text={service.description} />
                      </p>
                    ) : null}
                    <span className="label mt-auto flex items-center gap-3 pt-6 text-ink">
                      <span className="underline decoration-line-strong decoration-1 underline-offset-[0.3em] transition-colors duration-200 group-hover:decoration-accent">
                        See how I can help
                      </span>
                      <Arrow className="group-arrow text-accent" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-12 text-lead text-ink-muted">Services will be listed here soon.</p>
          )}
        </Container>
      </Section>

      <ServiceCta tone="paper" />
    </main>
  )
}
