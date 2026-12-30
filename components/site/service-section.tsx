import Link from 'next/link'

import { MarkdownText } from '@/components/site/markdown-text'
import { ServiceIcon } from '@/components/site/service-icon'
import type { ServiceEntry } from '@/lib/services'
import type { ServicePoint } from '@/sanity/lib/types'

export const serviceGroups = [
  { key: 'painPoints', heading: 'Problems you may be facing' },
  { key: 'fixes', heading: 'How I fix them' },
  { key: 'risks', heading: 'What can go wrong if you wait' },
] as const

export const groupId = (slug: string, key: string) => `service-${slug}-${key}`

function PointList({ id, heading, points }: { id: string; heading: string; points: ServicePoint[] }) {
  return (
    <div id={id} className="scroll-mt-20 lg:scroll-mt-8">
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

export function ServiceSection({ service }: { service: ServiceEntry }) {
  const [introduction, ...moreDescription] = (service.description ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
  const filled = serviceGroups.filter((group) => service[group.key]?.length)

  return (
    <section
      id={`service-${service.slug}`}
      aria-labelledby={service.slug}
      className="settle scroll-mt-16 border-t border-line-strong py-12 first:border-t-0 first:pt-0 lg:scroll-mt-8 lg:py-16"
    >
      <ServiceIcon url={service.iconUrl} />
      <h2 id={service.slug} className={`${service.iconUrl ? 'mt-6' : ''} max-w-[24ch] text-h1 font-medium text-ink`}>
        {service.title}
      </h2>
      {introduction ? <p className="mt-4 max-w-reading text-lead text-ink-muted">{introduction}</p> : null}
      {moreDescription.map((paragraph) => (
        <p key={paragraph} className="mt-3 max-w-reading text-body text-ink-muted">
          {paragraph}
        </p>
      ))}
      {service.caseStudy ? (
        <p className="mt-6 text-body">
          <Link href={`/projects/${service.caseStudy.slug}`} className="link font-medium">
            Read the {service.caseStudy.title} case study
          </Link>
        </p>
      ) : null}
      {filled.length ? (
        <div className="mt-10 space-y-10">
          {filled.map((group) => (
            <PointList
              key={group.key}
              id={groupId(service.slug, group.key)}
              heading={group.heading}
              points={service[group.key] ?? []}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
