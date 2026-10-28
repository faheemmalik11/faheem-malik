import Link from 'next/link'
import type { ReactNode } from 'react'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { Arrow } from '@/components/primitives/arrow'
import { MediaStage } from '@/components/site/media-stage'
import { CaseFileStrip } from '@/components/site/case-file-strip'
import { pixelFont } from '@/components/site/pixel-font'
import { pixel } from '@/components/site/writing-journal'
import { ReturnLink } from '@/components/site/return-link'
import { caseStudyInteractive } from '@/components/case-studies/lead-visual'
import { CoverImage, MediaFallback, Plate } from '@/components/site/project-media'
import { buildMetadata } from '@/lib/seo'
import { getAllWork, getIdentity, usingFixtures } from '@/lib/dev-content'
import type { ProjectCard } from '@/sanity/lib/types'
import { MarkdownText } from '@/components/site/markdown-text'
import { ProjectFacts } from '@/components/site/project-facts'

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

const two = (n: number) => String(n).padStart(2, '0')

/**
 * One project, treated as its own case file: a full-width band that changes tone with its
 * neighbours, a ruled header carrying its number and year, then words on one side and the
 * work on the other, flipping each time. The words come first on small screens.
 */
function Entry({ entry, index, total }: { entry: Entry; index: number; total: number }) {
  const { project, coverUrl, visual, interactive } = entry
  const mediaFirst = index % 2 === 1
  const year = yearOf(project)
  const href = `/projects/${project.slug}`

  return (
    <li
      className={`group relative isolate overflow-x-clip ${index % 2 === 0 ? 'bg-surface' : 'bg-paper'} grain py-10 lg:py-14`}
    >
      <Container width="wide">
        {/* The case file's header: where it sits in the set, and when. */}
        <CaseFileStrip index={index} total={total} year={year} />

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
            <ProjectFacts project={project} />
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
                className="crop-reveal block"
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

/** The years the set spans, for the dimension line under the introduction. */
function spanOf(projects: ProjectCard[]) {
  const years = projects.map(yearOf).filter((y): y is number => y !== null)
  if (!years.length) return null
  const first = Math.min(...years)
  const last = Math.max(...years)
  return first === last ? `${first}` : `${first} – ${last}`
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
  const range = spanOf(projects)

  return (
    <main id="main" className={pixelFont.variable}>
      {/*
        INTRODUCTION
        Set like the title block of a drawing sheet: the claim, and a dimension line under it
        measuring the set.
      */}
      <Section spacing="none" as="header" className="pt-8 pb-8 lg:pt-8 lg:pb-9">
        <Container width="wide">
          <ReturnLink href="/" label="Home" />
          <div className="mt-7 grid gap-x-12 gap-y-7 lg:grid-cols-12">
            <div className="lg:col-span-10">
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
