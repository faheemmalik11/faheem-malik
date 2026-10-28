import Image from 'next/image'
import type { CSSProperties } from 'react'

import { PortraitPlaceholder } from '@/components/site/portrait-placeholder'
import { HomeConnection, HomeJourney, HomeWriting } from '@/components/site/home-sections'
import { SelectedWork, type FeaturedItem } from '@/components/site/selected-work'
import { Testimonials, type TestimonialItem } from '@/components/site/testimonials'
import { StructuredData, compact } from '@/components/site/structured-data'
import { canAcceptMessages } from '@/lib/contact'
import { buildMetadata } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site-config'
import { Container } from '@/components/primitives/container'
import { caseStudyInteractive } from '@/components/case-studies/lead-visual'
import { Section } from '@/components/primitives/section'
import {
  getFeaturedWork,
  getFeaturedWritingItems,
  getIdentity,
  getJourney,
  getTestimonialList,
  usingFixtures,
} from '@/lib/dev-content'
import { MarkdownText } from '@/components/site/markdown-text'
import { CalendlyButton } from '@/components/site/calendly-button'
import { HeroGrid } from '@/components/site/hero-grid'
import { SectionNav, type NavSection } from '@/components/site/section-nav'

// Reading-order delay for the opening composition (see `.enter` in globals.css).
const stagger = (i: number) => ({ '--i': i }) as CSSProperties

export async function generateMetadata() {
  const identity = await getIdentity()
  // The site-wide defaults (SEO overrides, then name, hero statement and portrait) are
  // exactly the homepage's own metadata.
  return buildMetadata({ path: '/' }, identity)
}

const homeSections: NavSection[] = [
  { id: 'home-identity', index: '01', label: 'Identity' },
  { id: 'selected-work', index: '02', label: 'Selected Work' },
  { id: 'home-testimonials', index: '03', label: 'Testimonials' },
  { id: 'home-writing', index: '04', label: 'Writing' },
  { id: 'home-journey', index: '05', label: 'Journey' },
  { id: 'home-connection', index: '06', label: 'Connection' },
]

export default async function HomePage() {
  const [identity, featured, writing, journey, testimonials] = await Promise.all([
    getIdentity(),
    getFeaturedWork(),
    getFeaturedWritingItems(),
    getJourney(),
    getTestimonialList(),
  ])

  // An unpublished singleton is a configuration state, not content. Say so plainly
  // rather than inventing a hero.
  if (!identity) {
    return (
      <main id="main" className="flex flex-1 items-center">
        <Container width="wide">
          <p className="label">Site settings have not been published yet.</p>
        </Container>
      </main>
    )
  }

  // The statement carries the hero; the role sits in the eyebrow where it reads quickly
  // without becoming the largest thing on the page.
  const statement = identity.heroStatement ?? identity.tagline

  // The image builder reads Sanity environment variables at module load, so it is only
  // imported once there is actually an avatar to build a URL for. That keeps the
  // fixture preview working without any Sanity configuration.
  let avatarUrl: string | null = null
  if (identity.avatar) {
    const { urlForImage } = await import('@/sanity/lib/image')
    avatarUrl = urlForImage(identity.avatar)?.width(900).url() ?? null
  }

  // Featured work. In fixture mode the cover references are fictional and resolve to
  // nothing, so development media is supplied instead of a broken image; the real path
  // builds a URL from each project's own cover.
  let items: FeaturedItem[]
  if (usingFixtures) {
    const { DevProjectMedia } = await import('@/components/dev/dev-project-media')
    items = featured.map((project) => ({
      project,
      visual: <DevProjectMedia slug={project.slug} label={project.title} />,
    }))
  } else {
    const { urlForImage } = await import('@/sanity/lib/image')
    items = featured.map((project) => ({
      project,
      coverUrl: urlForImage(project.coverImage)?.width(1800).url() ?? null,
      interactive: caseStudyInteractive(project.slug) ?? undefined,
    }))
  }

  // Avatars are optional; the card falls back to initials. Same lazy import as above.
  let testimonialItems: TestimonialItem[] = testimonials.map((testimonial) => ({ testimonial }))
  if (testimonials.some((testimonial) => testimonial.authorAvatar)) {
    const { urlForImage } = await import('@/sanity/lib/image')
    testimonialItems = testimonials.map((testimonial) => ({
      testimonial,
      avatarUrl: urlForImage(testimonial.authorAvatar)?.width(96).height(96).url() ?? null,
    }))
  }

  // Thumbnails for video entries in the Writing section. Fixture images are fictional
  // references, so development shows the plain frame instead.
  const writingThumbs: Record<string, string> = {}
  if (!usingFixtures && writing.some((item) => item.thumbnail)) {
    const { urlForImage } = await import('@/sanity/lib/image')
    for (const item of writing) {
      const url = item.thumbnail ? urlForImage(item.thumbnail)?.width(800).url() : null
      if (url) writingThumbs[item.id] = url
    }
  }

  const certifications = journey.filter((entry) => entry.type === 'certification').length
  const stats = [
    { value: identity.projectsDelivered ?? 0, one: 'Project delivered', many: 'Projects delivered' },
    { value: identity.clientsServed ?? 0, one: 'Client served', many: 'Clients served' },
    { value: certifications, one: 'Certification', many: 'Certifications' },
  ].filter((stat) => stat.value > 0)

  const heroActions = (
    <>
      <a href="#contact" className="btn min-w-40 justify-center">
        Get in touch
      </a>
      <CalendlyButton
        url={process.env.NEXT_PUBLIC_CALENDLY_URL}
        className="btn btn-quiet min-h-11 min-w-40 justify-center px-[1.125rem] font-sans text-[0.9375rem] font-medium text-ink"
      >
        Schedule a call
        <span className="sr-only"> (opens the scheduling widget)</span>
      </CalendlyButton>
    </>
  )

  const personSchema = compact({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: identity.name,
    url: absoluteUrl('/'),
    jobTitle: identity.tagline,
    description: identity.heroStatement,
    email: identity.email ? `mailto:${identity.email}` : undefined,
    address: identity.location,
    sameAs: (identity.socialLinks ?? []).map((link) => link.url),
  })

  return (
    <>
      <StructuredData data={personSchema} />
      <SectionNav sections={homeSections} />
      <main id="main">
        {/*
          IDENTITY
          A two-voice opening: the name in a light italic serif sets the tone, the
          statement in sans makes the claim. Statement holds columns 1–8 with the
          portrait alongside at 9–12, dropping to meet the body copy, so the asymmetry
          comes from the 8/4 split rather than from empty columns. A blueprint grid sits
          behind the chapter and a ruler closes it, so the drawing has an edge.
        */}
        <Section spacing="none" as="header" className="grain relative overflow-hidden pt-(--space-section-compact)">
          <HeroGrid className="inset-0" />

          <Container width="wide" className="relative">
            <div className="grid grid-cols-4 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-x-8">
              <div className="col-span-4 lg:col-span-8">
                <p id="home-identity" className="label enter">
                  <span aria-hidden className="mr-3 text-ink-subtle">01</span>
                  {identity.tagline}
                  {identity.location ? <span className="text-ink-subtle"> · {identity.location}</span> : null}
                </p>

                {/* The warm voice. Smaller than the claim it introduces. */}
                <p className="enter mt-7 font-serif text-display font-light italic text-ink lg:mt-9" style={stagger(1)}>
                  {identity.name}
                </p>

                <h1 className="enter mt-3 max-w-[16ch] text-hero font-medium text-ink lg:mt-4" style={stagger(2)}>
                  {statement}
                </h1>

                {stats.length ? (
                  <dl
                    className="enter mt-8 grid max-w-xl grid-cols-3 divide-x divide-line border-t border-line pt-6 lg:mt-10"
                    style={stagger(3)}
                  >
                    {stats.map((stat) => (
                      <div key={stat.one} className="min-w-0 px-3 first:pl-0 sm:px-6">
                        <dd className="font-serif text-[2.25rem] leading-none font-light text-ink italic tabular-nums sm:text-[3rem]">
                          {stat.value}
                        </dd>
                        <dt className="label mt-2.5 max-sm:text-[0.6875rem] max-sm:tracking-[0.04em]">{stat.value === 1 ? stat.one : stat.many}</dt>
                      </div>
                    ))}
                  </dl>
                ) : identity.currentFocus ? (
                  <p className="enter mt-8 max-w-reading text-lead text-ink-muted lg:mt-10" style={stagger(3)}>
                    <MarkdownText text={identity.currentFocus} />
                  </p>
                ) : null}

                <div className="enter mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 lg:hidden" style={stagger(3)}>
                  {heroActions}
                </div>

                {identity.interests?.length ? (
                  <ul className="enter mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 lg:mt-14" style={stagger(4)}>
                    {identity.interests.map((interest) => (
                      <li key={interest} className="meta">
                        {interest}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              {/*
                Portrait. A wide crop on mobile where a tall one would push the words
                off the screen, a tall crop on desktop where it has a column of its own.
                Crop marks set it on the drawing rather than floating over it.
              */}
              <div className="enter col-span-4 lg:col-span-4 lg:col-start-9 lg:mt-16" style={stagger(3)}>
                <div className="crop">
                  <figure className="relative aspect-[3/2] overflow-hidden rounded-sm border border-line sm:aspect-[16/9] lg:aspect-[3/4]">
                    {avatarUrl ? (
                      <Image
                        src={avatarUrl}
                        alt={`${identity.name}`}
                        fill
                        sizes="(min-width: 1024px) 33vw, 100vw"
                        className="object-cover"
                        priority
                      />
                    ) : (
                      <PortraitPlaceholder />
                    )}
                  </figure>
                </div>
                {/* Beside the portrait on wide screens, so the actions stay above the fold under the tall statement. */}
                <div className="mt-8 hidden flex-wrap items-center gap-x-4 gap-y-3 lg:flex">{heroActions}</div>
              </div>
            </div>
          </Container>

          {/* Full-bleed: a ruler that stopped at the container's edges read as a stray dash. */}
          <div aria-hidden className="ruler mt-(--space-section-compact)" />
        </Section>

        <SelectedWork items={items} />
        <Testimonials items={testimonialItems} />
        <HomeWriting items={writing} thumbs={writingThumbs} />
        <HomeJourney identity={identity} entries={journey} />
        <HomeConnection identity={identity} canSendMessages={canAcceptMessages(identity.email)} />
      </main>

      {usingFixtures ? (
        <p className="label border-t border-line-strong bg-surface-strong px-4 py-2 text-center">
          Development preview with fictional fixture content
        </p>
      ) : null}
    </>
  )
}
