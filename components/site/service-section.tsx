import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { MarkdownText } from '@/components/site/markdown-text'
import { ServiceIcon } from '@/components/site/service-icon'
import type { ServiceEntry } from '@/lib/services'
import type { ServicePoint } from '@/sanity/lib/types'

const groups = [
  { key: 'painPoints', heading: 'Problems you may be facing' },
  { key: 'fixes', heading: 'How I fix them' },
  { key: 'risks', heading: 'What can go wrong if you wait' },
] as const

function PointList({ heading, points }: { heading: string; points: ServicePoint[] }) {
  return (
    <div>
      <h3 className="label">{heading}</h3>
      <ul className="mt-4 border-t border-line-strong">
        {points.map((point) => (
          <li key={point.title} className="grid gap-x-8 gap-y-1.5 border-b border-line-strong py-5 sm:grid-cols-[1fr_1.6fr]">
            <p className="text-body font-medium text-ink">{point.title}</p>
            <p className="text-body text-ink-muted">
              <MarkdownText text={point.text} />
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ServiceSection({ service, tone }: { service: ServiceEntry; tone: 'paper' | 'surface' }) {
  const [introduction, ...moreDescription] = (service.description ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
  const filled = groups.filter((group) => service[group.key]?.length)

  return (
    <Section tone={tone} spacing="compact" aria-labelledby={service.slug} id={`service-${service.slug}`}>
      <Container width="wide">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-8">
              <ServiceIcon url={service.iconUrl} />
              <h2 id={service.slug} className={`${service.iconUrl ? 'mt-6' : ''} max-w-[18ch] text-h1 font-medium text-ink`}>
                {service.title}
              </h2>
              {introduction ? <p className="mt-4 max-w-reading text-lead text-ink-muted">{introduction}</p> : null}
              {moreDescription.map((paragraph) => (
                <p key={paragraph} className="mt-3 max-w-reading text-body text-ink-muted">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
          {filled.length ? (
            <div className="space-y-10 lg:col-span-7">
              {filled.map((group) => (
                <PointList key={group.key} heading={group.heading} points={service[group.key] ?? []} />
              ))}
            </div>
          ) : null}
        </div>
      </Container>
    </Section>
  )
}
