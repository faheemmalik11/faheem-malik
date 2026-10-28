import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ReturnLink } from '@/components/site/return-link'
import { ServiceCta } from '@/components/site/service-cta'
import { ServiceSection } from '@/components/site/service-section'
import { StructuredData, compact } from '@/components/site/structured-data'
import { getIdentity } from '@/lib/dev-content'
import { buildMetadata } from '@/lib/seo'
import { getServiceEntries } from '@/lib/services'
import { absoluteUrl } from '@/lib/site-config'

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
  const [services, identity] = await Promise.all([getServiceEntries(), getIdentity()])
  const schema = {
    '@context': 'https://schema.org',
    '@graph': services.map((service) =>
      compact({
        '@type': 'Service',
        name: service.title,
        description: service.description,
        url: absoluteUrl(`/services#service-${service.slug}`),
        provider: identity?.name ? { '@type': 'Person', name: identity.name } : undefined,
      }),
    ),
  }

  return (
    <main id="main">
      <StructuredData data={schema} />
      <Section spacing="none" as="header" className="pt-8 pb-10 lg:pb-12">
        <Container width="wide">
          <ReturnLink href="/" label="Home" />
          <div className="mt-7 lg:max-w-[calc(10/12*100%)]">
            <h1 className="max-w-[20ch] text-display font-medium text-ink">
              How I can{' '}
              <span className="font-serif font-light italic">help your business.</span>
            </h1>
            <p className="mt-4 max-w-reading text-lead text-ink-muted">
              Here is the work I do, the problems I fix, and what can go wrong if they are left alone.
            </p>
          </div>
        </Container>
      </Section>

      {services.length > 1 ? (
        <nav aria-label="Services on this page" className="pb-10">
          <Container width="wide">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 border-t border-line-strong pt-5">
              {services.map((service) => (
                <li key={service.slug}>
                  <a
                    href={`#service-${service.slug}`}
                    className="text-small text-ink-muted underline decoration-line-strong decoration-1 underline-offset-[0.25em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
                  >
                    {service.title}
                  </a>
                </li>
              ))}
            </ul>
          </Container>
        </nav>
      ) : null}

      {services.length ? (
        services.map((service, index) => (
          <ServiceSection key={service.slug} service={service} tone={index % 2 === 0 ? 'surface' : 'paper'} />
        ))
      ) : (
        <Section tone="surface" spacing="compact">
          <Container width="wide">
            <p className="text-lead text-ink-muted">Services will be listed here soon.</p>
          </Container>
        </Section>
      )}

      <ServiceCta tone={services.length % 2 === 0 ? 'surface' : 'paper'} />
    </main>
  )
}
