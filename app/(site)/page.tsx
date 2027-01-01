import Image from 'next/image'
import type { CSSProperties } from 'react'

import { PortraitPlaceholder } from '@/components/site/portrait-placeholder'
import { HomeConnection, HomeJourney, HomeTalks, HomeWriting } from '@/components/site/home-sections'
import { SelectedWork, type FeaturedItem } from '@/components/site/selected-work'
import { Testimonials, type TestimonialItem } from '@/components/site/testimonials'
import { StructuredData, compact, personId, personSchema } from '@/components/site/structured-data'
import { canAcceptMessages } from '@/lib/contact'
import { buildMetadata } from '@/lib/seo'
import { getWritingThumbs } from '@/lib/writing-thumbs'
import { absoluteUrl } from '@/lib/site-config'
import { Container } from '@/components/primitives/container'
import { caseStudyInteractive } from '@/components/case-studies/lead-visual'
import { Section } from '@/components/primitives/section'
import {
  getFeaturedWork,
  getFeaturedWritingItems,
  getIdentity,
  getJourney,
  getTalkItems,
  getTestimonialList,
  usingFixtures,
  getSkillList,
} from '@/lib/dev-content'
import { skillIcons } from '@/lib/skill-icons'
import { orbitSkillNames } from '@/lib/skill-rings'
import { SkillsOrbit } from '@/components/site/skills-orbit'
import { MarkdownText } from '@/components/site/markdown-text'
import { CalendlyButton } from '@/components/site/calendly-button'
import { HeroGrid } from '@/components/site/hero-grid'
import { AvailabilityStatus } from '@/components/site/availability-status'
import { StatsBand } from '@/components/site/stats-band'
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
  { id: 'home-identity', label: 'Intro' },
  { id: 'selected-work', label: 'Selected projects' },
  { id: 'home-skills', label: 'Skills' },
  { id: 'home-testimonials', label: 'Testimonials' },
  { id: 'home-talks', label: 'Talks' },
  { id: 'home-writing', label: 'Blogs' },
  { id: 'home-journey', label: 'Career' },
  { id: 'home-connection', label: 'Contact' },
]

export default async function HomePage() {
  const [identity, featured, writing, journey, testimonials, allTalks, skills] = await Promise.all([
    getIdentity(),
    getFeaturedWork(),
    getFeaturedWritingItems(),
    getJourney(),
    getTestimonialList(),
    getTalkItems(),
    getSkillList(),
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
  // without becoming the largest thing on the page. The homepage fields come first so
  // the homepage can be repositioned without rewriting the About page.
  const statement = identity.homeHeadline ?? identity.heroStatement ?? identity.tagline
  const intro = identity.homeIntro ?? identity.currentFocus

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
  let testimonialItems: TestimonialItem[] = testimonials.map((testimonial) => ({
    testimonial,
  }))
  if (testimonials.some((testimonial) => testimonial.authorAvatar)) {
    const { urlForImage } = await import('@/sanity/lib/image')
    testimonialItems = testimonials.map((testimonial) => ({
      testimonial,
      avatarUrl: urlForImage(testimonial.authorAvatar)?.width(96).height(96).url() ?? null,
    }))
  }

  const writingThumbs = await getWritingThumbs(writing)

  const talks = allTalks.slice(0, 3)
  const talkThumbs: Record<string, string> = {}
  if (talks.some((talk) => talk.thumbnail)) {
    const { urlForImage } = await import('@/sanity/lib/image')
    for (const talk of talks) {
      const url = talk.thumbnail ? urlForImage(talk.thumbnail)?.width(960).url() : null
      if (url) talkThumbs[talk._id] = url
    }
  }

  const stats = identity.stats ?? []
  const orbitSkills = orbitSkillNames(skills.map((skill) => skill.name))
  const sections = homeSections.filter((section) => section.id !== 'home-skills' || orbitSkills.length > 0)

  const heroActions = (
    <>
      <a href="#selected-work" className="btn min-w-40 justify-center" data-cue>
        Explore my work
      </a>
      <CalendlyButton
        url={process.env.NEXT_PUBLIC_CALENDLY_URL}
        cue
        className="btn btn-quiet min-h-11 min-w-40 justify-center px-[1.125rem] font-sans text-small font-medium text-ink"
      >
        Book a call
        <span className="sr-only"> (opens the scheduling widget)</span>
      </CalendlyButton>
    </>
  )

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      compact({
        '@type': 'WebSite',
        '@id': absoluteUrl('/#website'),
        url: absoluteUrl('/'),
        name: identity.name,
        alternateName: identity.alternateName,
        publisher: { '@id': personId },
      }),
      // The intro says what the work is; the headline alone is too broad to describe a person.
      personSchema(identity, { description: intro ?? statement, image: avatarUrl }),
    ],
  }

  return (
    <>
      <StructuredData data={structuredData} />
      <SectionNav sections={sections} />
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
            <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
              <div className="col-span-4 lg:col-span-8">
                {/*
                  Below lg the portrait column is hidden, so the portrait, name and role form one
                  lockup and the claim stays high. From lg the role sits above the name as an eyebrow.
                  The role is written once: the section bar scrolls to it at every width.
                */}
                <div className="grid grid-cols-[auto_minmax(0,1fr)] content-center items-center gap-x-5 lg:flex lg:flex-col lg:items-start">
                  <div className="enter crop row-span-2 lg:hidden">
                    <figure className="relative size-24 overflow-hidden rounded-sm border border-line max-[22.5rem]:size-20 sm:size-32">
                      {avatarUrl ? (
                        <Image
                          src={avatarUrl}
                          alt={`${identity.name}`}
                          fill
                          sizes="(min-width: 1024px) 1px, (min-width: 640px) 128px, 96px"
                          className="object-cover object-top"
                          priority
                        />
                      ) : (
                        <PortraitPlaceholder />
                      )}
                    </figure>
                  </div>

                  {/* The warm voice. Smaller than the claim it introduces. */}
                  <p className="enter self-end font-serif text-display font-light italic text-ink lg:mt-9 lg:self-start" style={stagger(1)}>
                    <span className="relative inline-block">
                      {identity.name}
                        <svg
                          aria-hidden
                          className="sparkle drift-spin top-[-0.15em] -right-[0.55em] size-4 max-lg:hidden lg:size-5"
                          viewBox="0 0 51 52"
                          fill="none"
                        >
                          <path
                            fill="currentColor"
                            d="M51 52h-4v-4h4zm-4-4h-4v-4h4zm-4-4h-4v-4h4zm-4-4h-4v-4h4zm12-16v4H35v-4zm-35-8h-4v-4h4zm12 0h-4V0h4zm11 0h-4v-4h4zm-27-4H8V8h4zm31 0h-4V8h4zM8 8H4V4h4zm39 0h-4V4h4zM4 4H0V0h4zm47 0h-4V0h4z"
                          />
                        </svg>
                    </span>
                  </p>

                  <p id="home-identity" className="label enter mt-2 self-start max-lg:font-sans max-lg:text-small max-lg:tracking-normal max-lg:normal-case lg:order-first lg:mt-0">
                    <span className="max-lg:text-ink">{identity.tagline}</span>
                    {identity.location ? (
                      <span className="text-ink-muted max-lg:block">
                        <span className="max-lg:hidden"> · </span>
                        {identity.location}
                      </span>
                    ) : null}
                  </p>
                </div>

                <h1 className="enter mt-8 max-w-[16ch] text-hero font-medium text-ink lg:mt-4" style={stagger(2)}>
                  {statement}
                </h1>

                {intro ? (
                  <p className="enter mt-8 max-w-reading text-lead text-ink-muted lg:mt-10" style={stagger(3)}>
                    <MarkdownText text={intro} />
                  </p>
                ) : null}

                <div className="enter mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 lg:mt-10" style={stagger(3)}>
                  {heroActions}
                  <span className="max-sm:basis-full sm:ml-2">
                    <AvailabilityStatus availability={identity.availability} />
                  </span>
                </div>

                {identity.interests?.length ? (
                  <ul
                    className="enter mt-14 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 max-lg:hidden"
                    style={stagger(4)}
                  >
                    {identity.interests.map((interest) => (
                      <li key={interest} className="meta">
                        {interest}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              {/*
                Portrait, from lg up, in a column of its own. Crop marks set it on the
                drawing rather than floating over it.
              */}
              <div className="enter col-span-4 hidden lg:col-span-4 lg:col-start-9 lg:mt-16 lg:block" style={stagger(3)}>
                <div className="crop drift">
                  <figure className="relative aspect-[3/4] overflow-hidden rounded-sm border border-line">
                    {avatarUrl ? (
                      <Image
                        src={avatarUrl}
                        alt={`${identity.name}`}
                        fill
                        sizes="(min-width: 1024px) 33vw, 1px"
                        className="object-cover"
                        priority
                      />
                    ) : (
                      <PortraitPlaceholder />
                    )}
                  </figure>
                </div>
              </div>
            </div>
          </Container>

          {/* Full-bleed: a ruler that stopped at the container's edges read as a stray dash. */}
          <div aria-hidden className="ruler mt-(--space-section-compact)" />
        </Section>

        <div className="home-chapters">
          <StatsBand stats={stats} />
          <SelectedWork items={items} />
          <SkillsOrbit icons={skillIcons(orbitSkills)} />
          <Testimonials items={testimonialItems} />
          <HomeTalks talks={talks} thumbs={talkThumbs} />
          <HomeWriting items={writing} thumbs={writingThumbs} />
          <HomeJourney identity={identity} entries={journey} />
          <HomeConnection identity={identity} canSendMessages={canAcceptMessages(identity.email)} />
        </div>
      </main>

      {usingFixtures ? (
        <p className="label border-t border-line-strong bg-surface-strong px-4 py-2 text-center">
          Development preview with fictional fixture content
        </p>
      ) : null}
    </>
  )
}
