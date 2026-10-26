import Link from 'next/link'
import type { ReactNode } from 'react'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { Arrow } from '@/components/primitives/arrow'
import { MediaStage } from '@/components/site/media-stage'
import { pixelFont } from '@/components/site/pixel-font'
import { pixel } from '@/components/site/writing-journal'
import { ReturnLink } from '@/components/site/return-link'
import { caseStudyInteractive } from '@/components/case-studies/lead-visual'
import { CoverImage, MediaFallback, Plate } from '@/components/site/project-media'
import { buildMetadata } from '@/lib/seo'
import { getAllWork, getIdentity, usingFixtures } from '@/lib/dev-content'
import type { ProjectCard } from '@/sanity/lib/types'
import { MarkdownText } from '@/components/site/markdown-text'

export async function generateMetadata() {
  const identity = await getIdentity()
  return buildMetadata(
    {
      path: '/projects',
      title: 'Work',
      description: 'Selected projects, with the reasoning behind them intact.',
    },
    identity,
  )
}

type Entry = {
  project: ProjectCard
  coverUrl?: string | null
  visual?: ReactNode
  /** A live visual. Replaces the linked media, since its clicks belong to it. */
  interactive?: ReactNode
}

const yearOf = (project: ProjectCard) => {
  if (!project.completedAt) return null
  const year = new Date(project.completedAt).getUTCFullYear()
  return Number.isNaN(year) ? null : year
}

/** Only the facts a project actually carries. Absent fields produce no row. */
function facts(project: ProjectCard) {
  const out: Array<{ label: string; value: string }> = []
  const year = yearOf(project)
  if (year) out.push({ label: 'Year', value: String(year) })
  if (project.isClientWork !== undefined) {
    out.push({ label: 'Engagement', value: project.isClientWork ? 'Client' : 'Personal' })
  }
  if (project.techStack?.length) out.push({ label: 'Built with', value: project.techStack.join(' · ') })
  return out
}

const two = (n: number) => String(n).padStart(2, '0')

/**
 * One project, treated as its own case file: a full-width band that changes tone with its
 * neighbours, a ruled header carrying its number and year, then words on one side and the
 * work on the other, flipping each time. The words come first on small screens.
 */
function Entry({ entry, index, total }: { entry: Entry; index: number; total: number }) {
  const { project, coverUrl, visual, interactive } = entry
  const mediaFirst = index % 2 === 1
  const list = facts(project)
  const year = yearOf(project)
  const href = `/projects/${project.slug}`

  return (
    <li
      className={`group relative isolate overflow-x-clip ${index % 2 === 0 ? 'bg-surface' : 'bg-paper'} grain py-10 lg:py-14`}
    >
      <Container width="wide">
        {/* The case file's header: where it sits in the set, and when. */}
        <div className="flex items-center gap-4 border-t border-line-strong pt-4">
          <p className={`${pixel} text-ink transition-colors duration-200 group-hover:text-accent group-focus-within:text-accent`}>
            No. {two(index + 1)}
            <span className="text-ink-subtle"> / {two(total)}</span>
          </p>
          <span aria-hidden className="h-px flex-1 bg-line" />
          {year ? <p className={`${pixel} text-ink-muted`}>{year}</p> : null}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-8 lg:grid-cols-12">
          <div className={`lg:col-span-4 lg:row-start-1 ${mediaFirst ? 'lg:col-start-9' : 'lg:col-start-1'}`}>
            <h2 className="max-w-[16ch] text-h1 font-medium text-ink">
              <Link
                href={href}
                className="underline decoration-line-strong/70 decoration-1 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-accent group-hover:decoration-accent"
              >
                {project.title}
              </Link>
            </h2>
            {project.tagline ? (
              <p className="mt-5 max-w-reading text-body text-ink-muted">
                <MarkdownText text={project.tagline} />
              </p>
            ) : null}
            {list.length ? (
              <dl className="mt-8 border-t border-line">
                {list.map((fact) => (
                  <div key={fact.label} className="grid grid-cols-[7rem_1fr] gap-x-4 border-b border-line py-2.5">
                    <dt className="label self-center">{fact.label}</dt>
                    <dd className="meta text-ink">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <p className="mt-7">
              <Link href={href} className="btn btn-quiet">
                Open the case study
                <Arrow />
              </Link>
            </p>
          </div>

          <div className={`settle min-w-0 lg:col-span-8 lg:row-start-1 ${mediaFirst ? 'lg:col-start-1' : 'lg:col-start-5'}`}>
            {interactive ? (
              <>
                <div className="crop-reveal [--crop-gap:4px]">
                  <MediaStage>{interactive}</MediaStage>
                </div>
                <p className="label mt-4 flex items-center gap-2.5 text-ink-subtle">
                  <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                  Live case study · double-click to open
                </p>
              </>
            ) : (
              /* A second path to the same page: hidden from assistive technology so the title
                 stays the one announced link. */
              <Link
                href={href}
                aria-hidden
                tabIndex={-1}
                className="crop-reveal block transition-transform duration-500 ease-(--ease-out) lg:group-hover:-translate-y-0.5"
              >
                <Plate>
                  <div className="relative aspect-[3/2]">
                    {visual ??
                      (coverUrl ? (
                        <CoverImage
                          url={coverUrl}
                          alt={project.coverImage?.alt ?? project.title}
                          sizes="(min-width: 1024px) 60vw, 100vw"
                          ratio="absolute inset-0"
                        />
                      ) : (
                        <MediaFallback ratio="absolute inset-0" />
                      ))}
                  </div>
                </Plate>
              </Link>
            )}
          </div>
        </div>
      </Container>
    </li>
  )
}

/** The facts of the whole set, read off the projects themselves. */
function summarize(projects: ProjectCard[]) {
  const years = projects.map(yearOf).filter((y): y is number => y !== null)
  const tally = new Map<string, number>()
  for (const project of projects) for (const tech of project.techStack ?? []) tally.set(tech, (tally.get(tech) ?? 0) + 1)
  const stack = [...tally.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5).map(([tech]) => tech)
  return {
    first: years.length ? Math.min(...years) : null,
    last: years.length ? Math.max(...years) : null,
    client: projects.filter((p) => p.isClientWork === true).length,
    personal: projects.filter((p) => p.isClientWork === false).length,
    stack,
  }
}

export default async function ProjectsPage() {
  const projects = await getAllWork()

  let entries: Entry[]
  if (usingFixtures) {
    const { DevProjectMedia } = await import('@/components/dev/dev-project-media')
    entries = projects.map((project) => ({
      project,
      visual: <DevProjectMedia slug={project.slug} label={project.title} />,
    }))
  } else {
    const { urlForImage } = await import('@/sanity/lib/image')
    entries = projects.map((project) => ({
      project,
      coverUrl: urlForImage(project.coverImage)?.width(1600).url() ?? null,
      interactive: caseStudyInteractive(project.slug) ?? undefined,
    }))
  }

  const total = projects.length
  const summary = summarize(projects)
  const range =
    summary.first && summary.last ? (summary.first === summary.last ? `${summary.first}` : `${summary.first} – ${summary.last}`) : null

  return (
    <main id="main" className={pixelFont.variable}>
      {/*
        INTRODUCTION
        Set like the title block of a drawing sheet: the claim at the left, the sheet's own
        facts ruled into a table at the right, and a dimension line under both measuring the set.
      */}
      <Section spacing="none" as="header" className="pt-8 pb-8 lg:pt-8 lg:pb-9">
        <Container width="wide">
          <ReturnLink href="/" label="Home" />
          <div className="mt-7 grid gap-x-12 gap-y-7 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="label flex items-center gap-3">
                <span aria-hidden className="tabular-nums text-ink-subtle">01</span>
                Work
              </p>
              <h1 className="mt-4 max-w-[20ch] text-display font-medium text-ink">
                Things worth{' '}
                <span className="font-serif font-light italic">explaining properly.</span>
              </h1>
              <p className="mt-4 max-w-reading text-lead text-ink-muted">
                A collection rather than a catalogue: the work I would still defend, with the
                reasoning intact.
              </p>
            </div>

            {total ? (
              <dl className="self-end border-t border-line-strong lg:col-span-4">
                {[
                  { label: 'Projects', value: two(total) },
                  range ? { label: 'Span', value: range } : null,
                  summary.client || summary.personal
                    ? {
                        label: 'Mix',
                        value: [
                          summary.client ? `${two(summary.client)} client` : null,
                          summary.personal ? `${two(summary.personal)} personal` : null,
                        ]
                          .filter(Boolean)
                          .join(' · '),
                      }
                    : null,
                  summary.stack.length ? { label: 'Mostly', value: summary.stack.slice(0, 3).join(' · ') } : null,
                ]
                  .filter((row): row is { label: string; value: string } => row !== null)
                  .map((row) => (
                    <div key={row.label} className="grid grid-cols-[5.5rem_1fr] items-baseline gap-x-4 border-b border-line py-2">
                      <dt className={`${pixel} text-ink-subtle`}>{row.label}</dt>
                      <dd className={`${pixel} text-ink`}>{row.value}</dd>
                    </div>
                  ))}
              </dl>
            ) : null}
          </div>

          {/* A dimension line: the whole set, measured. */}
          {total ? (
            <div aria-hidden className="mt-8 flex items-center gap-3 text-ink-subtle">
              <span className="h-3 w-px bg-current" />
              <span className="h-px flex-1 bg-line-strong" />
              <span className={`${pixel} text-ink-muted`}>
                {two(total)} {total === 1 ? 'project' : 'projects'}
                {range ? ` · ${range}` : ''}
              </span>
              <span className="h-px flex-1 bg-line-strong" />
              <span className="h-3 w-px bg-current" />
            </div>
          ) : null}
        </Container>
      </Section>

      {entries.length ? (
        <ul>
          {entries.map((entry, index) => (
            <Entry key={entry.project._id} entry={entry} index={index} total={total} />
          ))}
        </ul>
      ) : (
        <Section tone="surface" spacing="spacious">
          <Container width="wide">
            <p className="label">No projects are published yet.</p>
          </Container>
        </Section>
      )}
    </main>
  )
}
