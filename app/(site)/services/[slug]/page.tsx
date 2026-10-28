import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { MarkdownText } from '@/components/site/markdown-text'
import { ReturnLink } from '@/components/site/return-link'
import { ServiceCta } from '@/components/site/service-cta'
import { ServiceIcon } from '@/components/site/service-icon'
import { StructuredData, compact } from '@/components/site/structured-data'
import { getIdentity } from '@/lib/dev-content'
import { buildMetadata } from '@/lib/seo'
import { getServiceEntries } from '@/lib/services'
import { absoluteUrl } from '@/lib/site-config'
import type { ServicePoint } from '@/sanity/lib/types'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params) {
  const { slug } = await params
  const [services, identity] = await Promise.all([getServiceEntries(), getIdentity()])
  const service = services.find((candidate) => candidate.slug === slug)
  if (!service) return buildMetadata({ path: `/services/${slug}`, title: 'Services', noIndex: true }, identity)

  return buildMetadata(
    { path: `/services/${service.slug}`, title: service.title, description: service.description },
    identity,
  )
}

const sections = [
  {
    key: 'painPoints',
    heading: 'Problems you may be facing',
    intro: 'These are the things clients usually tell me first.',
  },
  {
    key: 'fixes',
    heading: 'How I fix them',
    intro: 'What I do about each problem, and what you get.',
  },
  {
    key: 'risks',
    heading: 'What can go wrong if you wait',
    intro: 'Small problems grow over time, and they cost more to fix later.',
  },
] as const

function PointSection({
  id,
  heading,
  intro,
  points,
  tone,
}: {
  id: string
  heading: string
  intro: string
  points: ServicePoint[]
  tone: 'paper' | 'surface'
}) {
  return (
    <Section tone={tone} spacing="compact" aria-labelledby={id}>
      <Container width="wide">
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id={id} className="max-w-[16ch] text-h1 font-medium text-ink">
              {heading}
            </h2>
            <p className="mt-4 max-w-reading text-body text-ink-muted">{intro}</p>
          </div>
          <ol className="border-t border-line-strong lg:col-span-8">
            {points.map((point) => (
              <li key={point.title} className="grid gap-x-8 gap-y-2 border-b border-line-strong py-6 sm:grid-cols-[1fr_1.6fr]">
                <h3 className="text-h3 font-medium text-ink">{point.title}</h3>
                <p className="text-body text-ink-muted">
                  <MarkdownText text={point.text} />
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  )
}

export default async function ServicePage({ params }: Params) {
  const { slug } = await params
  const [services, identity] = await Promise.all([getServiceEntries(), getIdentity()])
  const service = services.find((candidate) => candidate.slug === slug)
  if (!service) notFound()

  const [introduction, ...moreDescription] = (service.description ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
  const others = services.filter((candidate) => candidate.slug !== service.slug)
  const filled = sections.filter((section) => service[section.key]?.length)
  let shown = 0
  const nextTone = () => (shown++ % 2 === 0 ? 'surface' : 'paper')

  const schema = compact({
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.description,
    url: absoluteUrl(`/services/${service.slug}`),
    provider: identity?.name ? { '@type': 'Person', name: identity.name } : undefined,
  })

  return (
    <main id="main">
      <StructuredData data={schema} />
      <Section spacing="none" as="header" className="pt-8 pb-12 lg:pb-16">
        <Container width="wide">
          <ReturnLink href="/services" label="All services" />
          <div className="mt-8 lg:max-w-[calc(10/12*100%)]">
            <ServiceIcon url={service.iconUrl} />
            <h1 className={`${service.iconUrl ? 'mt-6' : ''} max-w-[24ch] text-display font-medium text-ink`}>
              {service.title}
            </h1>
            {introduction ? <p className="mt-5 max-w-reading text-lead text-ink-muted">{introduction}</p> : null}
            {moreDescription.map((paragraph) => (
              <p key={paragraph} className="mt-4 max-w-reading text-body text-ink-muted">
                {paragraph}
              </p>
            ))}
          </div>
        </Container>
      </Section>

      {filled.map((section) => (
        <PointSection
          key={section.key}
          id={`service-${section.key}`}
          heading={section.heading}
          intro={section.intro}
          points={service[section.key] ?? []}
          tone={nextTone()}
        />
      ))}

      <ServiceCta tone={nextTone()} />

      {others.length ? (
        <Section tone={nextTone()} spacing="compact" aria-labelledby="other-services">
          <Container width="wide">
            <h2 id="other-services" className="label">
              Other services
            </h2>
            <ul className="mt-5 border-t border-line-strong">
              {others.map((other) => (
                <li key={other.slug} className="border-b border-line-strong">
                  <Link
                    href={`/services/${other.slug}`}
                    className="flex items-center justify-between gap-4 py-4 text-body text-ink-muted transition-colors duration-200 hover:text-ink"
                  >
                    {other.title}
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}
    </main>
  )
}
