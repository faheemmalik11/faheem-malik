import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import type { ProjectCard } from '@/sanity/lib/types'

/**
 * One featured project plus whatever media should represent it.
 *
 * `visual` lets the caller supply its own presentation — development fixtures use it to
 * show a mockup instead of a cover image that does not exist. When it is absent the
 * project's real cover image is used, so production never depends on this escape hatch.
 */
export type FeaturedItem = {
  project: ProjectCard
  coverUrl?: string | null
  visual?: ReactNode
}

function year(date?: string) {
  if (!date) return null
  const parsed = new Date(date)
  return Number.isNaN(parsed.getTime()) ? null : String(parsed.getFullYear())
}

/** Only the facts this project actually carries. Absent fields produce no row. */
function projectFacts(project: ProjectCard) {
  const facts: Array<{ label: string; value: string }> = []
  const completed = year(project.completedAt)
  if (completed) facts.push({ label: 'Year', value: completed })
  if (project.isClientWork !== undefined) {
    facts.push({ label: 'Engagement', value: project.isClientWork ? 'Client' : 'Personal' })
  }
  if (project.techStack?.length) {
    facts.push({ label: 'Built with', value: project.techStack.join(' · ') })
  }
  return facts
}

/**
 * An opaque product window. The interior is white so a screenshot separates from the
 * warm paper behind it, with a firm edge rather than a soft one.
 */
function Plate({
  children,
  className = '',
  bleedOnMobile = false,
}: {
  children: ReactNode
  className?: string
  bleedOnMobile?: boolean
}) {
  const edges = bleedOnMobile
    ? 'max-lg:rounded-none max-lg:border-x-0'
    : ''
  return (
    <div
      className={`relative overflow-hidden rounded-md border border-line-strong bg-white shadow-[0_12px_32px_-8px_rgba(26,25,23,0.14)] ${edges} ${className}`.trim()}
    >
      {children}
    </div>
  )
}

function CoverImage({ url, title, sizes }: { url: string; title: string; sizes: string }) {
  return (
    <div className="relative aspect-[16/10]">
      <Image src={url} alt={title} fill sizes={sizes} className="object-cover" />
    </div>
  )
}

/**
 * The lead feature: the exhibition piece. Media takes columns 2–12 so it has room to be
 * read, the title sits offset below it, and the facts hang in the margin rail at left.
 */
function LeadProject({ item }: { item: FeaturedItem }) {
  const { project, coverUrl, visual } = item
  const facts = projectFacts(project)

  return (
    <div className="group">
      <Container width="wide" className="max-lg:px-0">
        <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
          <div className="col-span-4 lg:col-span-11 lg:col-start-2">
            {/* Redundant click target: hidden from assistive tech so the title below
                remains the single announced link to this project. */}
            <Link
              href={`/projects/${project.slug}`}
              aria-hidden
              tabIndex={-1}
              className="block transition-transform duration-500 ease-out lg:group-hover:-translate-y-0.5"
            >
              <Plate bleedOnMobile>
                {visual ?? (coverUrl ? (
                  <CoverImage
                    url={coverUrl}
                    title={project.title}
                    sizes="(min-width: 1024px) 90vw, 100vw"
                  />
                ) : null)}
              </Plate>
            </Link>
          </div>
        </div>
      </Container>

      <Container width="wide" className="mt-8 lg:mt-10">
        <div className="grid grid-cols-4 gap-x-6 gap-y-8 lg:grid-cols-12 lg:gap-x-8">
          {facts.length ? (
            <dl className="col-span-4 space-y-5 lg:col-span-3">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="label">{fact.label}</dt>
                  <dd className="meta mt-1.5 text-ink">{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          <div className={facts.length ? 'col-span-4 lg:col-span-8 lg:col-start-5' : 'col-span-4 lg:col-span-9 lg:col-start-2'}>
            <h3 className="max-w-[20ch] text-display font-medium text-ink">
              <Link
                href={`/projects/${project.slug}`}
                className="underline decoration-line/70 decoration-1 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-accent group-hover:decoration-accent"
              >
                {project.title}
              </Link>
            </h3>
            {project.tagline ? (
              <p className="mt-6 max-w-reading text-lead text-ink-muted">{project.tagline}</p>
            ) : null}
          </div>
        </div>
      </Container>
    </div>
  )
}

/**
 * Supporting projects. Deliberately quieter than the lead and alternating sides, so the
 * section varies in density without each row becoming its own design.
 */
function SupportingProject({ item, index }: { item: FeaturedItem; index: number }) {
  const { project, coverUrl, visual } = item
  const mediaFirst = index % 2 === 0
  const facts = projectFacts(project)

  return (
    <li className="group grid grid-cols-4 gap-x-6 gap-y-6 border-t border-line pt-10 lg:grid-cols-12 lg:gap-x-8 lg:pt-14">
      <div
        className={`col-span-4 lg:col-span-5 ${mediaFirst ? 'lg:col-start-2' : 'lg:col-start-7 lg:order-2'}`}
      >
        <Link
          href={`/projects/${project.slug}`}
          aria-hidden
          tabIndex={-1}
          className="block transition-transform duration-500 ease-out lg:group-hover:-translate-y-0.5"
        >
          <Plate>
            {visual ?? (coverUrl ? (
              <CoverImage
                url={coverUrl}
                title={project.title}
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            ) : null)}
          </Plate>
        </Link>
      </div>

      <div
        className={`col-span-4 lg:col-span-4 ${mediaFirst ? 'lg:col-start-8' : 'lg:col-start-2 lg:order-1'}`}
      >
        <h3 className="max-w-[22ch] text-h2 font-medium text-ink">
          <Link
            href={`/projects/${project.slug}`}
            className="underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-accent group-hover:decoration-accent"
          >
            {project.title}
          </Link>
        </h3>
        {project.tagline ? (
          <p className="mt-4 max-w-reading text-body text-ink-muted">{project.tagline}</p>
        ) : null}
        {facts.length ? (
          <p className="meta mt-5 border-t border-line pt-3">
            {facts.map((fact) => fact.value).join(' · ')}
          </p>
        ) : null}
      </div>
    </li>
  )
}

/**
 * The homepage's introduction to the work — an exhibition, not the full catalogue.
 * Renders nothing at all when no project is featured, rather than an empty chapter.
 */
export function SelectedWork({ items }: { items: FeaturedItem[] }) {
  if (items.length === 0) return null

  const [lead, ...supporting] = items

  return (
    <Section tone="surface" spacing="spacious" aria-labelledby="selected-work">
      <Container width="wide">
        <div className="grid grid-cols-4 items-baseline gap-x-6 lg:grid-cols-12 lg:gap-x-8">
          <h2 id="selected-work" className="label col-span-2 lg:col-span-6">
            Selected work
          </h2>
          <p className="col-span-2 text-right lg:col-span-6">
            <Link
              href="/projects"
              className="meta text-ink-muted underline decoration-line decoration-1 underline-offset-[0.25em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
            >
              All work
            </Link>
          </p>
        </div>
      </Container>

      <div className="mt-10 lg:mt-14">
        <LeadProject item={lead} />
      </div>

      {supporting.length ? (
        <Container width="wide" className="mt-20 lg:mt-28">
          <ul className="space-y-10 lg:space-y-14">
            {supporting.map((item, index) => (
              <SupportingProject key={item.project._id} item={item} index={index} />
            ))}
          </ul>
        </Container>
      ) : null}
    </Section>
  )
}
