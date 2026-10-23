import Link from 'next/link'
import type { ReactNode } from 'react'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { Arrow } from '@/components/primitives/arrow'
import { ChapterHead } from '@/components/site/chapter-head'
import { CoverImage, Plate } from '@/components/site/project-media'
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
  /** A live visual. Takes the place of the linked media, since its clicks belong to it. */
  interactive?: ReactNode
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

/** The project's number in this sequence, hung in the margin with a guide line below. */
function IndexRail({ index }: { index: number }) {
  return (
    <div aria-hidden className="flex h-full flex-col items-start">
      <span className="label tabular-nums text-ink-subtle transition-colors duration-200 group-hover:text-accent">
        {String(index).padStart(2, '0')}
      </span>
      <span className="rule-dotted-v mt-4 ml-[0.4em] w-px flex-1" />
    </div>
  )
}

/** The title as the project's one announced link; an arrow slides in when it is the target. */
function ProjectTitleLink({ project, decoration }: { project: ProjectCard; decoration: string }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className={`underline decoration-1 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-accent group-hover:decoration-accent ${decoration}`}
    >
      {project.title}
      <Arrow className="group-arrow ml-[0.3em] inline-flex align-middle text-accent opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 [&_svg]:size-[0.42em]" />
    </Link>
  )
}

/**
 * The lead feature: the exhibition piece. Media takes columns 2–12 so it has room to be
 * read, its number hangs in column 1, and the title sits offset below with the facts in
 * the margin rail. A live case study gets a caption tab saying it can be used.
 */
function LeadProject({ item }: { item: FeaturedItem }) {
  const { project, coverUrl, visual, interactive } = item
  const facts = projectFacts(project)

  return (
    <div className="group">
      <Container width="wide" className="max-lg:px-0">
        <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
          <div className="hidden lg:col-span-1 lg:row-span-2 lg:block">
            <IndexRail index={1} />
          </div>

          <div className="settle col-span-4 lg:col-span-11">
            {interactive ? (
              <>
                <p className="label mb-3 flex items-center justify-between gap-4 max-lg:px-(--gutter)">
                  <span className="flex items-center gap-2.5 text-ink">
                    <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                    Live case study
                  </span>
                  <span className="text-ink-subtle max-sm:hidden">Choose a stage · double-click to open</span>
                </p>
                <div className="crop-reveal max-lg:mx-(--gutter)">{interactive}</div>
              </>
            ) : (
              /* Redundant click target: hidden from assistive tech so the title below
                 remains the single announced link to this project. */
              <Link
                href={`/projects/${project.slug}`}
                aria-hidden
                tabIndex={-1}
                className="crop-reveal block transition-transform duration-500 ease-(--ease-out) lg:group-hover:-translate-y-0.5"
              >
                <Plate bleedOnMobile>
                  {visual ?? (coverUrl ? (
                    <CoverImage
                      url={coverUrl}
                      alt={project.coverImage?.alt ?? project.title}
                      sizes="(min-width: 1024px) 90vw, 100vw"
                    />
                  ) : null)}
                </Plate>
              </Link>
            )}
          </div>

          <div className="col-span-4 mt-8 grid grid-cols-4 gap-x-6 gap-y-8 max-lg:px-(--gutter) lg:col-span-11 lg:mt-10 lg:grid-cols-11 lg:gap-x-8">
            {facts.length ? (
              <dl className="col-span-4 space-y-5 lg:col-span-3">
                {facts.map((fact) => (
                  <div key={fact.label} className="border-t border-line pt-3">
                    <dt className="label">{fact.label}</dt>
                    <dd className="meta mt-1.5 text-ink">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <div className={facts.length ? 'col-span-4 lg:col-span-8' : 'col-span-4 lg:col-span-11'}>
              <h3 className="max-w-[20ch] text-display font-medium text-ink">
                <ProjectTitleLink project={project} decoration="decoration-line/70" />
              </h3>
              {project.tagline ? (
                <p className="mt-6 max-w-reading text-lead text-ink-muted">{project.tagline}</p>
              ) : null}
            </div>
          </div>
        </div>
      </Container>
    </div>
  )
}

/**
 * Supporting projects. Quieter than the lead and alternating sides, so the section varies
 * in density without each row becoming its own design. The words stay beside a tall
 * visual as it scrolls past instead of leaving a column of empty paper under them.
 */
function SupportingProject({ item, index }: { item: FeaturedItem; index: number }) {
  const { project, coverUrl, visual, interactive } = item
  const mediaFirst = index % 2 === 0
  const facts = projectFacts(project)

  return (
    <li className="group grid grid-cols-4 gap-x-6 gap-y-6 border-t border-line pt-10 lg:grid-cols-12 lg:gap-x-8 lg:pt-14">
      <div className="hidden lg:col-span-1 lg:row-start-1 lg:block">
        <IndexRail index={index + 2} />
      </div>

      <div
        className={`settle col-span-4 lg:row-start-1 lg:col-span-6 ${mediaFirst ? 'lg:col-start-2' : 'lg:col-start-7'}`}
      >
        {interactive ? (
          <div className="crop-reveal">{interactive}</div>
        ) : (
          <Link
            href={`/projects/${project.slug}`}
            aria-hidden
            tabIndex={-1}
            className="crop-reveal block transition-transform duration-500 ease-(--ease-out) lg:group-hover:-translate-y-0.5"
          >
            <Plate>
              {visual ?? (coverUrl ? (
                <CoverImage
                  url={coverUrl}
                  alt={project.coverImage?.alt ?? project.title}
                  sizes="(min-width: 1024px) 45vw, 100vw"
                />
              ) : null)}
            </Plate>
          </Link>
        )}
      </div>

      <div
        className={`col-span-4 lg:sticky lg:top-10 lg:row-start-1 lg:col-span-4 lg:self-start ${mediaFirst ? 'lg:col-start-9' : 'lg:col-start-2'}`}
      >
        <h3 className="max-w-[22ch] text-h2 font-medium text-ink">
          <ProjectTitleLink project={project} decoration="decoration-transparent" />
        </h3>
        {project.tagline ? (
          <p className="mt-4 max-w-reading text-body text-ink-muted">{project.tagline}</p>
        ) : null}
        {facts.length ? (
          <dl className="mt-6 border-t border-line">
            {facts.map((fact) => (
              <div key={fact.label} className="grid grid-cols-[7rem_1fr] gap-x-4 border-b border-line py-2.5">
                <dt className="label self-center">{fact.label}</dt>
                <dd className="meta text-ink">{fact.value}</dd>
              </div>
            ))}
          </dl>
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
    <Section
      tone="surface"
      spacing="compact"
      aria-labelledby="selected-work"
      // Edge-to-edge previews on phones put the crop marks' outset past the viewport.
      className="grain overflow-x-clip"
    >
      <Container width="wide">
        <ChapterHead index="02" label="Selected work" id="selected-work" href="/projects" action="All work" />
      </Container>

      <div className="mt-10 lg:mt-14">
        <LeadProject item={lead} />
      </div>

      {supporting.length ? (
        <Container width="wide" className="mt-16 lg:mt-24">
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
