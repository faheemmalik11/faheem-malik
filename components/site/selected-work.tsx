import Link from 'next/link'
import type { ReactNode } from 'react'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { Arrow } from '@/components/primitives/arrow'
import { ChapterHead } from '@/components/site/chapter-head'
import { Sheen } from '@/components/site/sheen'
import { MediaStage } from '@/components/site/media-stage'
import { CoverImage, Plate } from '@/components/site/project-media'
import { ProjectFacts } from '@/components/site/project-facts'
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
 * One project: words on one side, its media on the other, flipping sides row by row so
 * the list reads as a rhythm rather than a stack. Every media frame shares one landscape
 * ratio, and the title sits at the top of the row beside the media's top edge. Stacked on
 * small screens, the words come first and the media follows.
 */
function ProjectRow({ item, index }: { item: FeaturedItem; index: number }) {
  const { project, coverUrl, visual, interactive } = item
  const mediaFirst = index % 2 === 1

  return (
    <li className="group grid grid-cols-1 gap-x-10 gap-y-8 border-t border-line pt-10 first:border-t-0 first:pt-0 lg:grid-cols-12 lg:gap-x-12 lg:pt-14 lg:first:pt-0">
      <div className={`lg:col-span-4 lg:row-start-1 ${mediaFirst ? 'lg:col-start-9' : 'lg:col-start-1'}`}>
        <h3 className="max-w-[18ch] text-h1 font-medium text-ink">
          <ProjectTitleLink project={project} decoration="decoration-line/70" />
        </h3>
        {project.tagline ? <p className="mt-5 max-w-reading text-body text-ink-muted">{project.tagline}</p> : null}
        <ProjectFacts project={project} />
        <p className="mt-6 lg:hidden">
          <Link href={`/projects/${project.slug}`} className="btn btn-quiet">
            View case study
            <Arrow />
          </Link>
        </p>
      </div>

      <div
        className={`settle min-w-0 max-lg:hidden lg:col-span-8 lg:row-start-1 ${mediaFirst ? 'lg:col-start-1' : 'lg:col-start-5'}`}
      >
        {interactive ? (
          <>
            <div className="crop-reveal relative [--crop-gap:4px]">
              {/* Layout guides left visible, like the drawing was set out before the window. */}
              <span aria-hidden className="rule-dotted-v absolute -inset-y-8 -left-5 w-px max-lg:hidden" />
              <span aria-hidden className="rule-dotted-v absolute -inset-y-8 -right-5 w-px max-lg:hidden" />
              <MediaStage>{interactive}</MediaStage>
              <Sheen />
            </div>
          </>
        ) : (
          /* Redundant click target: hidden from assistive tech so the title stays the
             single announced link to this project. */
          <Link href={`/projects/${project.slug}`} aria-hidden tabIndex={-1} className="crop-reveal lift block">
            <Plate>
              <div className="relative aspect-[4/3]">
                {visual ??
                  (coverUrl ? (
                    <CoverImage
                      url={coverUrl}
                      alt={project.coverImage?.alt ?? project.title}
                      sizes="(min-width: 1024px) 60vw, 100vw"
                      ratio="absolute inset-0"
                    />
                  ) : null)}
              </div>
            </Plate>
            <Sheen />
          </Link>
        )}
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

  return (
    <Section
      tone="surface"
      spacing="compact"
      aria-labelledby="selected-work"
      // Edge-to-edge previews on phones put the crop marks' outset past the viewport.
      className="grain overflow-x-clip"
    >
      <Container width="wide">
        <ChapterHead label="Selected projects" id="selected-work" href="/projects" action="All projects" />
      </Container>

      <Container width="wide" className="mt-10 lg:mt-14">
        <ul className="space-y-14 lg:space-y-20">
          {items.map((item, index) => (
            <ProjectRow key={item.project._id} item={item} index={index} />
          ))}
        </ul>
      </Container>
    </Section>
  )
}
