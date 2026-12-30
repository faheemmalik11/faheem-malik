import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ReturnLink } from '@/components/site/return-link'
import { ServiceCta } from '@/components/site/service-cta'
import { ServiceIndex } from '@/components/site/service-index'
import { ServiceSection, groupId, serviceGroups } from '@/components/site/service-section'
import { StructuredData, compact, personRef } from '@/components/site/structured-data'
import { getIdentity } from '@/lib/dev-content'
import { buildMetadata } from '@/lib/seo'
import { getServiceEntries } from '@/lib/services'
import { absoluteUrl } from '@/lib/site-config'

export async function generateMetadata() {
  const identity = await getIdentity()
  return buildMetadata(
    {
      path: '/services',
      title: 'Software and Financial Automation Services',
      description:
        'Full-stack, backend and AI development, including financial automation for real estate businesses: invoice intake, bank reconciliation, approvals and DATEV.',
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
        provider: personRef(identity),
      }),
    ),
  }

  return (
    <main id="main">
      <StructuredData data={schema} />
      <Section spacing="none" as="header" className="pt-8 pb-10 lg:pb-14">
        <Container width="wide">
          <ReturnLink href="/" label="Home" />
          <div className="mt-7 lg:max-w-[calc(10/12*100%)]">
            <h1 className="enter max-w-[20ch] text-display font-medium text-ink">
              How I can{' '}
              <span className="font-serif font-light italic">help your business.</span>
            </h1>
            <p className="enter mt-4 max-w-reading text-lead text-ink-muted" style={{ '--i': 1 } as React.CSSProperties}>
              Here is the work I do, the problems I fix, and what can go wrong if they are left alone.
            </p>
          </div>
        </Container>
      </Section>

      <Section spacing="none" className="pb-(--space-section-compact)">
        <Container width="wide">
          {services.length ? (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 lg:grid-cols-[15rem_minmax(0,1fr)]">
              <ServiceIndex
                items={services.map((service) => ({
                  slug: service.slug,
                  title: service.title,
                  groups: serviceGroups
                    .filter((group) => service[group.key]?.length)
                    .map((group) => ({ id: groupId(service.slug, group.key), label: group.heading })),
                }))}
              />
              <div className="min-w-0 max-lg:pt-8">
                {services.map((service) => (
                  <ServiceSection key={service.slug} service={service} />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-lead text-ink-muted">Services will be listed here soon.</p>
          )}
        </Container>
      </Section>

      <ServiceCta tone="surface" />
    </main>
  )
}
