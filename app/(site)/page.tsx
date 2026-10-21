import Image from 'next/image'

import { PortraitPlaceholder } from '@/components/site/portrait-placeholder'
import { HomeConnection, HomeJourney, HomeWriting } from '@/components/site/home-sections'
import { SelectedWork, type FeaturedItem } from '@/components/site/selected-work'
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
  usingFixtures,
} from '@/lib/dev-content'
import { MarkdownText } from '@/components/site/markdown-text'

const availabilityLabels: Record<string, string> = {
  open: 'Open to work',
  freelance: 'Freelance only',
  selective: 'Open to select projects',
  booked: 'Not available',
}

export async function generateMetadata() {
  const identity = await getIdentity()
  // The site-wide defaults (SEO overrides, then name, hero statement and portrait) are
  // exactly the homepage's own metadata.
  return buildMetadata({ path: '/' }, identity)
}

export default async function HomePage() {
  const [identity, featured, writing, journey] = await Promise.all([
    getIdentity(),
    getFeaturedWork(),
    getFeaturedWritingItems(),
    getJourney(),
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
      <main id="main">
        {/*
          IDENTITY
          A two-voice opening: the name in a light italic serif sets the tone, the
          statement in sans makes the claim. Statement holds columns 1–8 with the
          portrait immediately alongside at 9–12 and dropping to meet the body copy, so
          the asymmetry comes from the 8/4 split rather than from empty columns. A faint
          rule grid sits behind the whole chapter to give the type something to sit on.
        */}
        <Section spacing="spacious" as="header" className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -top-24"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--color-line) 1px, transparent 1px), linear-gradient(to bottom, var(--color-line) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
              maskImage:
                'radial-gradient(ellipse 70% 60% at 30% 35%, rgba(0,0,0,0.45), transparent 72%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 70% 60% at 30% 35%, rgba(0,0,0,0.45), transparent 72%)',
            }}
          />

          <Container width="wide" className="relative">
            <div className="grid grid-cols-4 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-x-8">
              <div className="col-span-4 lg:col-span-8">
                <p className="label">
                  {identity.tagline}
                  {identity.location ? <span className="text-ink-subtle"> · {identity.location}</span> : null}
                </p>

                {/* The warm voice. Smaller than the claim it introduces. */}
                <p className="mt-7 font-serif text-display font-light italic text-ink lg:mt-9">
                  {identity.name}
                </p>

                <h1 className="mt-3 max-w-[16ch] text-hero font-medium text-ink lg:mt-4">
                  {statement}
                </h1>

                {identity.currentFocus ? (
                  <p className="mt-8 max-w-reading text-lead text-ink-muted lg:mt-10">
                    <MarkdownText text={identity.currentFocus} />
                  </p>
                ) : null}

                {identity.interests?.length ? (
                  <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 lg:mt-14">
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
              */}
              <div className="col-span-4 lg:col-span-4 lg:col-start-9 lg:mt-16">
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

                <dl className="mt-7 space-y-5 lg:rule-v lg:pl-6">
                  {identity.availability ? (
                    <div>
                      <dt className="label">Available</dt>
                      <dd className="meta mt-1.5 text-ink">
                        {availabilityLabels[identity.availability] ?? identity.availability}
                      </dd>
                    </div>
                  ) : null}
                  {identity.location ? (
                    <div>
                      <dt className="label">Based in</dt>
                      <dd className="meta mt-1.5 text-ink">{identity.location}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            </div>
          </Container>
        </Section>

        <SelectedWork items={items} />
        <HomeWriting items={writing} />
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
