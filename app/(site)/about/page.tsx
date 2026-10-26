import type { CSSProperties } from 'react'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ReturnLink } from '@/components/site/return-link'
import { PortraitPlaceholder } from '@/components/site/portrait-placeholder'
import { RichText } from '@/components/site/rich-text'
import { AboutServices, type ServiceEntry } from '@/components/site/about-services'
import { ChapterHead } from '@/components/site/chapter-head'
import { HeroGrid } from '@/components/site/hero-grid'
import { SectionNav } from '@/components/site/section-nav'
import { buildMetadata, shareImageUrl } from '@/lib/seo'
import { getIdentity, getJourney, getServiceList, getSkillList, usingFixtures } from '@/lib/dev-content'
import type { JourneyEntry } from '@/sanity/lib/types'
import { MarkdownText } from '@/components/site/markdown-text'

export async function generateMetadata() {
  const identity = await getIdentity()
  return buildMetadata(
    {
      path: '/about',
      title: 'About',
      description: identity?.heroStatement,
      image: await shareImageUrl(identity?.avatar),
    },
    identity,
  )
}

const typeLabels: Record<string, string> = {
  experience: 'Role',
  education: 'Education',
  certification: 'Certification',
  course: 'Course',
  award: 'Award',
  milestone: 'Milestone',
}

const categoryLabels: Record<string, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  database: 'Data',
  devops: 'Infrastructure',
  'ai-integrations': 'AI & Integrations',
  mobile: 'Mobile',
  design: 'Design',
  tools: 'Tools',
  other: 'Other',
}

function span(entry: JourneyEntry) {
  const start = entry.startDate ? new Date(entry.startDate).getFullYear() : null
  const end = entry.isCurrent ? 'Now' : entry.endDate ? new Date(entry.endDate).getFullYear() : null
  if (start && end) return start === end ? `${start}` : `${start} to ${end}`
  return String(start ?? end ?? '')
}

/**
 * Service icons are drawn as CSS masks, and a mask from another origin needs CORS headers that
 * Sanity's image CDN does not send. Inlining the small SVG as a data URL avoids that; a fetch
 * that fails drops only that icon.
 */
async function iconDataUrl(url: string | undefined): Promise<string | null> {
  if (!url) return null
  const { CONTENT_REVALIDATE_SECONDS } = await import('@/sanity/lib/client')
  try {
    const response = await fetch(url, { next: { revalidate: CONTENT_REVALIDATE_SECONDS } })
    if (!response.ok || !response.headers.get('content-type')?.includes('svg')) return null
    const svg = await response.text()
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
  } catch {
    return null
  }
}

export default async function AboutPage() {
  const [identity, journey, skills, serviceList] = await Promise.all([
    getIdentity(),
    getJourney(),
    getSkillList(),
    getServiceList(),
  ])

  if (!identity) {
    return (
      <main id="main" className="flex flex-1 items-center">
        <Container width="wide">
          <p className="label">Site settings have not been published yet.</p>
        </Container>
      </main>
    )
  }

  let avatarUrl: string | null = null
  let services: ServiceEntry[] = serviceList.map((service) => ({ ...service, iconUrl: null }))
  if (!usingFixtures) {
    const { urlForImage } = await import('@/sanity/lib/image')
    if (identity.avatar) avatarUrl = urlForImage(identity.avatar)?.width(1000).url() ?? null
    services = await Promise.all(
      serviceList.map(async (service) => ({
        ...service,
        iconUrl: await iconDataUrl(service.icon ? urlForImage(service.icon)?.url() : undefined),
      })),
    )
  }

  // Grouped for scanning only. There is no proficiency in the content model by design.
  const grouped = skills.reduce<Record<string, string[]>>((acc, skill) => {
    ;(acc[skill.category] ??= []).push(skill.name)
    return acc
  }, {})

  // Chapters are numbered by what is actually on the page, so an unpublished one leaves no gap.
  const hasStory = Boolean(identity.bio?.length)
  const hasNow = Boolean(identity.currentFocus || identity.interests?.length)
  const hasHistory = journey.length > 0
  const hasToolkit = Object.keys(grouped).length > 0
  const hasServices = services.length > 0
  const chapters = [
    { id: 'about-intro', label: 'Introduction', show: true },
    { id: 'about-story', label: 'Story', show: hasStory },
    { id: 'about-now', label: 'Right now', show: hasNow },
    { id: 'about-history', label: 'History', show: hasHistory },
    { id: 'about-toolkit', label: 'Toolkit', show: hasToolkit },
    { id: 'about-services', label: 'Services', show: hasServices },
  ]
    .filter((chapter) => chapter.show)
    .map((chapter, i) => ({ ...chapter, index: String(i + 1).padStart(2, '0') }))
  const number = (id: string) => chapters.find((chapter) => chapter.id === id)?.index ?? ''
  const [firstBlock, ...otherBlocks] = identity.bio ?? []

  return (
    <>
      <SectionNav sections={chapters} />
      <main id="main">
        {/*
          INTRODUCTION
          The name in the italic serif voice at full scale: this page is about the person, so
          the person leads. The blueprint grid and ruler carry over from the homepage opening.
        */}
        <Section spacing="none" as="header" className="grain relative overflow-hidden pt-(--space-section-compact)">
          <HeroGrid className="inset-0" />
          <Container width="wide" className="relative">
            <div className="grid grid-cols-4 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-x-8">
              <div className="col-span-4 lg:col-span-8">
                <ReturnLink href="/" label="Home" />
                <p id="about-intro" className="label enter mt-8">
                  <span aria-hidden className="mr-3 text-ink-subtle">01</span>
                  About
                </p>
                <h1 className="enter mt-6 font-serif text-hero font-light italic text-ink" style={{ '--i': 1 } as CSSProperties}>
                  {identity.name}
                </h1>
                {identity.heroStatement ? (
                  <p className="enter mt-8 max-w-reading text-lead text-ink-muted lg:mt-10" style={{ '--i': 2 } as CSSProperties}>
                    <MarkdownText text={identity.heroStatement} />
                  </p>
                ) : null}
              </div>

              <div className="enter col-span-4 lg:col-span-4 lg:col-start-9 lg:mt-12" style={{ '--i': 3 } as CSSProperties}>
                <div className="crop">
                  <figure className="relative aspect-[3/2] overflow-hidden rounded-sm border border-line sm:aspect-[16/9] lg:aspect-[3/4]">
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatarUrl} alt={identity.name} className="size-full object-cover" />
                    ) : (
                      <PortraitPlaceholder />
                    )}
                  </figure>
                </div>
                {identity.location ? (
                  <dl className="mt-8 lg:rule-v lg:pl-6">
                    <dt className="label">Based in</dt>
                    <dd className="meta mt-1.5 text-ink">{identity.location}</dd>
                  </dl>
                ) : null}
              </div>
            </div>
          </Container>
          <div aria-hidden className="ruler mt-(--space-section-compact)" />
        </Section>

        {/*
          STORY
          A change of tone and of pace: the opening line is set large as a statement, the rest
          follows at reading size, offset to the right so the page has a hinge rather than a column.
        */}
        {hasStory ? (
          <Section tone="surface" spacing="default" className="grain" aria-labelledby="about-story">
            <Container width="wide">
              <ChapterHead index={number('about-story')} label="Story" id="about-story" />
              <div className="mt-12 grid grid-cols-4 gap-x-6 gap-y-10 lg:mt-16 lg:grid-cols-12 lg:gap-x-8">
                <div className="col-span-4 lg:col-span-10 [&_p]:max-w-[36ch] [&_p]:text-h2 [&_p]:font-medium [&_p]:tracking-[-0.02em] [&_p]:text-ink">
                  <RichText value={[firstBlock]} />
                </div>
                {otherBlocks.length ? (
                  <div className="col-span-4 lg:col-span-6 lg:col-start-5 lg:rule-v lg:pl-10">
                    <RichText value={otherBlocks} />
                  </div>
                ) : null}
              </div>
            </Container>
          </Section>
        ) : null}

        {/*
          RIGHT NOW
          Back to paper, and to the serif voice: what is occupying me, said plainly and large,
          with the things I do away from the keyboard indexed beside it.
        */}
        {hasNow ? (
          <Section spacing="default" aria-labelledby="about-now">
            <Container width="wide">
              <ChapterHead index={number('about-now')} label="Right now" id="about-now" />
              <div className="mt-12 grid grid-cols-4 gap-x-6 gap-y-12 lg:mt-16 lg:grid-cols-12 lg:gap-x-8">
                {identity.currentFocus ? (
                  <p className="col-span-4 max-w-[28ch] font-serif text-display font-light italic text-ink lg:col-span-8">
                    <MarkdownText text={identity.currentFocus} />
                  </p>
                ) : null}
                {identity.interests?.length ? (
                  <div className="col-span-4 lg:col-span-3 lg:col-start-10">
                    <p className="label">Away from the keyboard</p>
                    <ol className="mt-4 border-t border-line">
                      {identity.interests.map((interest, i) => (
                        <li key={interest} className="grid grid-cols-[2rem_1fr] items-baseline border-b border-line py-3">
                          <span aria-hidden className="label tabular-nums text-ink-subtle">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span className="meta text-ink">{interest}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : null}
              </div>
            </Container>
          </Section>
        ) : null}

        {/*
          HISTORY
          A timeline with a rail, years hung at the left: time is the structure here, so it is
          the one place on the page where a long vertical run is the point.
        */}
        {hasHistory ? (
          <Section tone="surface" spacing="default" className="grain" aria-labelledby="about-history">
            <Container width="wide">
              <ChapterHead index={number('about-history')} label="History" id="about-history" />
              <ul className="mt-10 lg:mt-14">
                {journey.map((entry, i) => (
                  <li
                    key={entry._id}
                    className="grid grid-cols-[5.5rem_9px_1fr] gap-x-5 sm:grid-cols-[8rem_9px_1fr] lg:grid-cols-[13rem_9px_1fr_8rem] lg:gap-x-8"
                  >
                    <span className="meta pt-[1.65rem] tabular-nums text-ink lg:pt-9">{span(entry)}</span>
                    <span className="relative">
                      <span
                        aria-hidden
                        className={`absolute top-[2.1rem] left-0 size-[9px] rounded-full border lg:top-[2.6rem] ${
                          entry.isCurrent
                            ? 'border-accent bg-accent shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-accent)_15%,transparent)]'
                            : 'border-ink-subtle bg-surface'
                        }`}
                      />
                      {i < journey.length - 1 ? (
                        <span
                          aria-hidden
                          className="absolute top-[calc(2.1rem+9px)] -bottom-px left-1/2 w-px -translate-x-1/2 bg-line-strong lg:top-[calc(2.6rem+9px)]"
                        />
                      ) : null}
                    </span>
                    <div className="pt-6 pb-8 lg:pt-8 lg:pb-12">
                      <h3 className="text-h2 font-medium text-ink">{entry.title}</h3>
                      {entry.institution ? (
                        <p className="meta mt-1.5">
                          {entry.institution}
                          {entry.location ? ` · ${entry.location}` : ''}
                        </p>
                      ) : null}
                      {entry.description ? (
                        <p className="mt-4 max-w-reading text-body text-ink-muted">
                          <MarkdownText text={entry.description} />
                        </p>
                      ) : null}
                      {entry.credentialUrl ? (
                        <p className="mt-4">
                          <a
                            href={entry.credentialUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="meta underline decoration-line decoration-1 underline-offset-[0.22em] transition-colors duration-150 hover:text-ink hover:decoration-accent"
                          >
                            Credential
                          </a>
                        </p>
                      ) : null}
                    </div>
                    <span className="label hidden pt-9 text-right lg:block">{typeLabels[entry.type] ?? entry.type}</span>
                  </li>
                ))}
              </ul>
            </Container>
          </Section>
        ) : null}

        {/*
          TOOLKIT
          The densest, most reference-like part, so it is set as a ledger: a large count per
          discipline, then the names. Columns divided by hairlines instead of boxed.
        */}
        {hasToolkit ? (
          <Section tone="strong" spacing="default" className="grain" aria-labelledby="about-toolkit">
            <Container width="wide">
              <ChapterHead index={number('about-toolkit')} label="Toolkit" id="about-toolkit" />
              <dl className="mt-10 grid grid-cols-2 gap-y-12 lg:mt-14 lg:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]">
                {Object.entries(grouped).map(([category, names]) => (
                  <div
                    key={category}
                    className="group border-l border-line pl-5 transition-colors duration-200 hover:border-accent lg:pl-8"
                  >
                    <dt>
                      <span
                        aria-hidden
                        className="block font-serif text-display font-light italic leading-none text-ink-subtle transition-colors duration-200 group-hover:text-accent"
                      >
                        {String(names.length).padStart(2, '0')}
                      </span>
                      <span className="label mt-5 block text-ink">{categoryLabels[category] ?? category}</span>
                    </dt>
                    <dd className="meta mt-3 leading-relaxed">{names.join(' · ')}</dd>
                  </div>
                ))}
              </dl>
            </Container>
          </Section>
        ) : null}

        <AboutServices services={services} index={number('about-services')} />
      </main>
    </>
  )
}
