import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { caseStudyLeadVisual } from '@/components/case-studies/lead-visual'
import { ReturnLink } from '@/components/site/return-link'
import { CoverImage, MediaFallback, Plate } from '@/components/site/project-media'
import { ProjectVideo, resolveVideoSource } from '@/components/site/project-video'
import { RichText } from '@/components/site/rich-text'
import { StructuredData, compact } from '@/components/site/structured-data'
import { buildMetadata, shareImageUrl } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site-config'
import { getAllWork, getIdentity, getWorkBySlug, usingFixtures } from '@/lib/dev-content'
import type { Project } from '@/sanity/lib/types'
import { MarkdownText } from '@/components/site/markdown-text'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params) {
  const { slug } = await params
  const [project, identity] = await Promise.all([getWorkBySlug(slug), getIdentity()])
  if (!project) return buildMetadata({ path: `/projects/${slug}`, title: 'Project', noIndex: true }, identity)

  return buildMetadata(
    {
      path: `/projects/${project.slug}`,
      title: project.seo?.metaTitle ?? project.title,
      description: project.seo?.metaDescription ?? project.tagline,
      image: await shareImageUrl(project.seo?.ogImage ?? project.coverImage),
      noIndex: project.seo?.noIndex,
      type: 'article',
    },
    identity,
  )
}

function factList(project: Project) {
  const facts: Array<{ label: string; value: string }> = []
  if (project.completedAt) {
    const y = new Date(project.completedAt).getFullYear()
    if (!Number.isNaN(y)) facts.push({ label: 'Year', value: String(y) })
  }
  if (project.isClientWork !== undefined) {
    facts.push({ label: 'Engagement', value: project.isClientWork ? 'Client' : 'Personal' })
  }
  if (project.role) facts.push({ label: 'Role', value: project.role })
  if (project.techStack?.length) facts.push({ label: 'Built with', value: project.techStack.join(' · ') })
  return facts
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params
  const project = await getWorkBySlug(slug)
  if (!project) notFound()

  const facts = factList(project)

  // The next project to look at, so a story ends with somewhere to go.
  const all = await getAllWork()
  const index = all.findIndex((candidate) => candidate.slug === project.slug)
  const next = all.length > 1 ? all[(index + 1) % all.length] : null

  const videoSource = resolveVideoSource(project.video)
  const leadVisual = caseStudyLeadVisual(project.slug)

  let coverUrl: string | null = null
  let posterUrl: string | null = null
  let gallery: Array<{ url: string; alt: string }> = []
  let devVisual = null
  if (usingFixtures) {
    const { DevProjectMedia } = await import('@/components/dev/dev-project-media')
    devVisual = <DevProjectMedia slug={project.slug} label={project.title} />
  } else {
    const { urlForImage } = await import('@/sanity/lib/image')
    coverUrl = urlForImage(project.coverImage)?.width(2000).url() ?? null
    posterUrl = urlForImage(project.video?.thumbnail)?.width(1600).url() ?? null
    gallery = (project.gallery ?? []).flatMap((image, i) => {
      const url = urlForImage(image)?.width(1400).url()
      // Without author alt text, say what the image is part of rather than guess at it.
      return url ? [{ url, alt: image.alt ?? `${project.title}, image ${i + 1}` }] : []
    })
  }

  const externalLinks = [
    project.liveUrl ? { href: project.liveUrl, label: 'Visit the site' } : null,
    project.repoUrl ? { href: project.repoUrl, label: 'Source repository' } : null,
  ].filter((link): link is { href: string; label: string } => link !== null)

  const schema = compact({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    url: absoluteUrl(`/projects/${project.slug}`),
    abstract: project.tagline,
    dateCreated: project.completedAt,
    keywords: project.techStack,
  })

  return (
    <main id="main">
      <StructuredData data={schema} />
      <Section spacing="default" as="header">
        <Container width="wide">
          <ReturnLink href="/projects" label="All projects" />
          <h1 className="mt-6 max-w-[20ch] text-h1 font-medium text-ink">{project.title}</h1>
          {project.tagline ? (
            <p className="mt-6 max-w-reading text-lead text-ink-muted"><MarkdownText text={project.tagline} /></p>
          ) : null}
        </Container>
      </Section>

      <Container width="wide" className="max-lg:px-0">
        {leadVisual ?? (
          <Plate bleedOnMobile>
            {devVisual ??
              (coverUrl ? (
                <CoverImage
                  url={coverUrl}
                  alt={project.coverImage?.alt ?? project.title}
                  sizes="100vw"
                  ratio="aspect-[16/9]"
                  priority
                />
              ) : (
                <MediaFallback ratio="aspect-[16/9]" />
              ))}
          </Plate>
        )}
      </Container>

      <Section spacing="default">
        <Container width="wide">
          <div className="grid grid-cols-4 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-x-8">
            {facts.length ? (
              <dl className="col-span-4 space-y-5 lg:col-span-3">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="label">{fact.label}</dt>
                    <dd className="meta mt-1.5 max-w-[30ch] text-ink">{fact.value}</dd>
                  </div>
                ))}
                {externalLinks.length ? (
                  <div className="border-t border-line pt-5">
                    <dt className="label">Links</dt>
                    <dd className="mt-2 space-y-1.5">
                      {externalLinks.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="meta block underline decoration-line decoration-1 underline-offset-[0.22em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
                        >
                          {link.label}
                        </a>
                      ))}
                    </dd>
                  </div>
                ) : null}
              </dl>
            ) : null}

            {/* The story. Section headings are whatever the author chose — no fixed
                Problem / Approach / Outcome scaffolding. */}
            {project.storySections?.length ? (
              <div className="col-span-4 lg:col-span-8 lg:col-start-5">
                {project.storySections.map((section, i) => (
                  <section key={`${section.heading}-${i}`} className={i === 0 ? '' : 'mt-14'}>
                    <h2 className="max-w-[24ch] text-h2 font-medium text-ink">{section.heading}</h2>
                    <RichText value={section.body} className="mt-5" />
                  </section>
                ))}
              </div>
            ) : null}
          </div>
        </Container>
      </Section>

      {videoSource || gallery.length ? (
        <Section tone="surface" spacing="default">
          <Container width="wide">
            <p className="label">Media</p>
            {videoSource ? (
              <div className="mt-8 lg:w-10/12">
                <ProjectVideo
                  source={videoSource}
                  caption={project.video?.caption}
                  projectTitle={project.title}
                  posterUrl={posterUrl}
                />
              </div>
            ) : null}
            {gallery.length ? (
              <ul className="mt-8 grid grid-cols-4 gap-6 lg:grid-cols-12 lg:gap-8">
                {gallery.map(({ url, alt }, i) => (
                  <li key={url} className={i % 3 === 0 ? 'col-span-4 lg:col-span-7' : 'col-span-4 lg:col-span-5'}>
                    <Plate>
                      <CoverImage
                        url={url}
                        alt={alt}
                        sizes="(min-width: 1024px) 45vw, 100vw"
                        ratio="aspect-[4/3]"
                      />
                    </Plate>
                  </li>
                ))}
              </ul>
            ) : null}
          </Container>
        </Section>
      ) : null}

      {project.testimonials?.length ? (
        <Section spacing="default">
          <Container width="wide">
            <ul className="grid grid-cols-4 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-x-8">
              {project.testimonials.map((quote) => (
                <li key={quote._id} className="col-span-4 lg:col-span-6 lg:col-start-4">
                  <blockquote className="border-l border-line-strong pl-6">
                    <p className="max-w-reading text-lead text-ink"><MarkdownText text={quote.content} /></p>
                    <footer className="meta mt-4">
                      {quote.authorName}
                      {quote.authorTitle ? ` · ${quote.authorTitle}` : ''}
                      {quote.company ? ` · ${quote.company}` : ''}
                    </footer>
                  </blockquote>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      <Section tone="surface" spacing="default">
        <Container width="wide">
          <div className="grid grid-cols-4 items-end gap-x-6 gap-y-8 lg:grid-cols-12 lg:gap-x-8">
            <p className="col-span-4 lg:col-span-3">
              <Link
                href="/projects"
                className="meta underline decoration-line decoration-1 underline-offset-[0.25em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
              >
                All work
              </Link>
            </p>
            {next ? (
              <div className="col-span-4 lg:col-span-8 lg:col-start-5">
                <p className="label">Next project</p>
                <h2 className="mt-3 max-w-[22ch] text-h2 font-medium text-ink">
                  <Link
                    href={`/projects/${next.slug}`}
                    className="underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-accent"
                  >
                    {next.title}
                  </Link>
                </h2>
              </div>
            ) : null}
          </div>
        </Container>
      </Section>
    </main>
  )
}
