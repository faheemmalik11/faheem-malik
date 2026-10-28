import Link from 'next/link'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { CardRail } from '@/components/site/card-rail'
import { ChapterHead } from '@/components/site/chapter-head'
import { CoverImage, MediaFallback, Plate } from '@/components/site/project-media'

export type MoreProject = {
  slug: string
  title: string
  tagline?: string
  coverUrl: string | null
  coverAlt: string
}

const cardWidths = ['w-full max-w-xl', 'w-[86%] sm:w-1/2']
const defaultCardWidth = 'w-[86%] sm:w-1/2 lg:w-1/3'

export function MoreProjects({ projects, tone }: { projects: MoreProject[]; tone: 'paper' | 'surface' | 'strong' }) {
  if (!projects.length) return null

  return (
    <Section tone={tone} spacing="default" aria-labelledby="more-projects">
      <Container width="wide">
        <ChapterHead label="More projects" id="more-projects" href="/projects" action="All projects" />
        <div className="mt-10 lg:mt-14">
          <CardRail count={projects.length} label="More projects" itemName="project">
            <ul className="flex">
              {projects.map((project) => (
                <li key={project.slug} className={`shrink-0 snap-start pr-6 ${cardWidths[projects.length - 1] ?? defaultCardWidth}`}>
                  <Link href={`/projects/${project.slug}`} className="group block">
                    <Plate>
                      {project.coverUrl ? (
                        <CoverImage
                          url={project.coverUrl}
                          alt={project.coverAlt}
                          sizes="(min-width: 1024px) 28rem, 86vw"
                          ratio="aspect-[16/10]"
                        />
                      ) : (
                        <MediaFallback ratio="aspect-[16/10]" />
                      )}
                    </Plate>
                    <h3 className="mt-5 text-title font-medium text-ink underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-colors duration-200 group-hover:decoration-accent">
                      {project.title}
                    </h3>
                    {project.tagline ? (
                      <p className="mt-2 line-clamp-2 text-body text-ink-muted">{project.tagline}</p>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </CardRail>
        </div>
      </Container>
    </Section>
  )
}
