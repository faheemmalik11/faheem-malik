import Link from 'next/link'
import type { ReactNode } from 'react'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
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

function facts(project: ProjectCard) {
  const out: string[] = []
  if (project.completedAt) {
    const y = new Date(project.completedAt).getFullYear()
    if (!Number.isNaN(y)) out.push(String(y))
  }
  if (project.isClientWork !== undefined) out.push(project.isClientWork ? 'Client' : 'Personal')
  if (project.techStack?.length) out.push(project.techStack.join(' · '))
  return out
}

/**
 * The collection. Featured work keeps a wide plate; the rest alternate into a narrower
 * two-column rhythm, so a long list stays browsable without becoming a card catalogue.
 */
function Entry({ entry, index }: { entry: Entry; index: number }) {
  const { project, coverUrl, visual, interactive } = entry
  const wide = Boolean(project.isFeatured)
  const flip = !wide && index % 2 === 1

  const media = visual ?? (coverUrl ? (
    <CoverImage
      url={coverUrl}
      alt={project.coverImage?.alt ?? project.title}
      sizes={wide ? '(min-width: 1024px) 80vw, 100vw' : '(min-width: 1024px) 45vw, 100vw'}
      ratio={wide ? 'aspect-[16/9]' : 'aspect-[4/3]'}
    />
  ) : (
    <MediaFallback ratio={wide ? 'aspect-[16/9]' : 'aspect-[4/3]'} />
  ))

  return (
    <li className="group border-t border-line pt-10 lg:pt-14">
      <div className="grid grid-cols-4 gap-x-6 gap-y-6 lg:grid-cols-12 lg:gap-x-8">
        <div
          className={
            wide
              ? 'col-span-4 lg:col-span-10 lg:col-start-2'
              : `col-span-4 lg:col-span-6 ${flip ? 'lg:col-start-7 lg:order-2' : 'lg:col-start-1'}`
          }
        >
          {interactive ?? (
            <Link href={`/projects/${project.slug}`} aria-hidden tabIndex={-1} className="block transition-transform duration-500 ease-out lg:group-hover:-translate-y-0.5">
              <Plate>{media}</Plate>
            </Link>
          )}
        </div>

        <div
          className={
            wide
              ? 'col-span-4 lg:col-span-7 lg:col-start-2'
              : `col-span-4 lg:col-span-5 ${flip ? 'lg:col-start-2 lg:order-1' : 'lg:col-start-8'}`
          }
        >
          <h2 className={`max-w-[24ch] font-medium text-ink ${wide ? 'text-h2' : 'text-h3'}`}>
            <Link
              href={`/projects/${project.slug}`}
              className="underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-accent group-hover:decoration-accent"
            >
              {project.title}
            </Link>
          </h2>
          {project.tagline ? (
            <p className="mt-3 max-w-reading text-body text-ink-muted"><MarkdownText text={project.tagline} /></p>
          ) : null}
          {facts(project).length ? (
            <p className="meta mt-5 border-t border-line pt-3">{facts(project).join(' · ')}</p>
          ) : null}
        </div>
      </div>
    </li>
  )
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

  return (
    <main id="main">
      <Section spacing="default" as="header">
        <Container width="wide">
          <ReturnLink href="/" label="Home" />
          <p className="label mt-6">Work</p>
          <h1 className="mt-5 max-w-[18ch] text-h1 font-medium text-ink">
            Things worth explaining properly.
          </h1>
          <p className="mt-6 max-w-reading text-lead text-ink-muted">
            A collection rather than a catalogue: the work I would still defend, with the
            reasoning intact.
          </p>
        </Container>
      </Section>

      <Section tone="surface" spacing="spacious">
        <Container width="wide">
          {entries.length ? (
            <ul className="space-y-14 lg:space-y-20">
              {entries.map((entry, index) => (
                <Entry key={entry.project._id} entry={entry} index={index} />
              ))}
            </ul>
          ) : (
            <p className="label">No projects are published yet.</p>
          )}
        </Container>
      </Section>
    </main>
  )
}
