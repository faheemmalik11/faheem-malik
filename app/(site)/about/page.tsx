import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ChapterHead } from '@/components/site/chapter-head'
import { MarkdownText } from '@/components/site/markdown-text'
import { PortraitPlaceholder } from '@/components/site/portrait-placeholder'
import { ReturnLink } from '@/components/site/return-link'
import { RichText } from '@/components/site/rich-text'
import { CareerTimeline, type CareerEntry } from '@/components/site/career-timeline'
import { SectionNav } from '@/components/site/section-nav'
import { StructuredData, personSchema } from '@/components/site/structured-data'
import { absoluteUrl } from '@/lib/site-config'
import { skillIcons } from '@/lib/skill-icons'
import { SkillsExplorer } from '@/components/site/skills-explorer'
import { buildMetadata, shareImageUrl } from '@/lib/seo'
import { getIdentity, getJourney, getSkillList, usingFixtures } from '@/lib/dev-content'
import type { PortableTextBlock } from 'next-sanity'

import type { JourneyEntry } from '@/sanity/lib/types'

export async function generateMetadata() {
  const identity = await getIdentity()
  const seo = identity?.aboutSeo
  return buildMetadata(
    {
      path: '/about',
      title: seo?.metaTitle ?? 'About me',
      description: seo?.metaDescription ?? (identity ? openingParagraph(identity.bio) : undefined) ?? identity?.heroStatement,
      ogTitle: seo?.ogTitle,
      ogDescription: seo?.ogDescription,
      image: await shareImageUrl(identity?.avatar),
    },
    identity,
  )
}

/** The bio's first paragraph as plain text: what the page itself says first about the person. */
function openingParagraph(bio?: PortableTextBlock[]) {
  const first = bio?.find((block) => block._type === 'block')
  const children = (first as { children?: Array<{ text?: string }> } | undefined)?.children
  const text = children?.map((child) => child.text ?? '').join('').trim()
  return text || undefined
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

function year(date?: string) {
  return date ? new Date(date).getUTCFullYear() : null
}

/** `2021 to 2023`, `2023 to Now`, or a single year. */
function span(entry: JourneyEntry) {
  const start = year(entry.startDate)
  const end = entry.isCurrent ? 'Now' : year(entry.endDate)
  if (start && end) return start === end ? `${start}` : `${start} – ${end}`
  return String(start ?? end ?? '')
}

/** How long it lasted, when both ends are known: `2 yrs`, `8 mos`. */
function length(entry: JourneyEntry) {
  if (!entry.startDate) return undefined
  const start = new Date(entry.startDate)
  const end = entry.isCurrent ? new Date() : entry.endDate ? new Date(entry.endDate) : null
  if (!end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return undefined
  const months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + (end.getUTCMonth() - start.getUTCMonth())
  if (months < 1) return undefined
  if (months < 12) return `${months} mo${months === 1 ? '' : 's'}`
  const years = Math.round((months / 12) * 2) / 2
  return `${years} yr${years === 1 ? '' : 's'}`
}

export default async function AboutPage() {
  const [identity, journey, skills] = await Promise.all([
    getIdentity(),
    getJourney(),
    getSkillList(),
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
  if (!usingFixtures) {
    const { urlForImage } = await import('@/sanity/lib/image')
    if (identity.avatar) avatarUrl = urlForImage(identity.avatar)?.width(1000).url() ?? null
  }

  // Grouped for scanning only. There is no proficiency in the content model by design.
  const grouped = skills.reduce<Record<string, string[]>>((acc, skill) => {
    ;(acc[skill.category] ??= []).push(skill.name)
    return acc
  }, {})
  const skillGroups = Object.entries(grouped).map(([key, names]) => ({
    key,
    label: categoryLabels[key] ?? key,
    names,
  }))

  const career: CareerEntry[] = journey.map((entry) => ({
    id: entry._id,
    title: entry.title,
    place: [entry.institution, entry.location].filter(Boolean).join(' · ') || undefined,
    dates: span(entry),
    length: length(entry),
    kind: typeLabels[entry.type] ?? entry.type,
    current: Boolean(entry.isCurrent),
    body: entry.description ? <MarkdownText text={entry.description} /> : undefined,
    credentialUrl: entry.credentialUrl,
  }))

  const hasCareer = career.length > 0
  const hasSkills = skillGroups.length > 0
  const chapters = [
    { id: 'about-intro', label: 'About', show: true },
    { id: 'about-career', label: 'Career', show: hasCareer },
    { id: 'about-skills', label: 'Skills', show: hasSkills },
  ]
    .filter((chapter) => chapter.show)

  // Google's ProfilePage guidance lists an About page as a valid example, since the page
  // is primarily about the site's owner. The homepage refers to the same Person by id.
  const profileSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: absoluteUrl('/about'),
    mainEntity: personSchema(identity, {
      description: openingParagraph(identity.bio) ?? identity.heroStatement,
      image: avatarUrl,
    }),
  }

  return (
    <>
      <StructuredData data={profileSchema} />
      <SectionNav sections={chapters} />
      <main id="main">
        <Section spacing="none" as="header" className="grain relative pt-10 pb-(--space-section-compact) lg:pt-12">
          <Container width="wide">
            <ReturnLink href="/" label="Home" />
            <div className="mt-8 grid grid-cols-4 gap-x-6 gap-y-10 lg:mt-10 lg:grid-cols-12 lg:gap-x-10">
              <figure className="col-span-4 sm:col-span-2 lg:col-span-4">
                <div className="crop">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-sm border border-line-strong bg-surface max-sm:aspect-[3/2]">
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatarUrl} alt={identity.name} className="size-full object-cover object-top" />
                    ) : (
                      <PortraitPlaceholder />
                    )}
                  </div>
                </div>
              </figure>

              <div id="about-intro" className="col-span-4 lg:col-span-8">
                <h1 className="enter text-h1 font-medium text-ink">{identity.name}</h1>
                {identity.heroStatement ? (
                  <p className="mt-4 max-w-[26ch] font-serif text-display font-light italic text-ink">
                    <MarkdownText text={identity.heroStatement} />
                  </p>
                ) : null}

                <div className="mt-10 grid gap-x-10 gap-y-10 xl:grid-cols-[1fr_16rem]">
                  {identity.bio?.length ? (
                    <div className="max-w-[40rem] min-[120rem]:max-w-[48rem] xl:border-r xl:border-line xl:pr-10">
                      <RichText value={identity.bio} />
                    </div>
                  ) : (
                    <span />
                  )}

                  <dl className="space-y-6 self-start">
                    {identity.location ? (
                      <div>
                        <dt className={`label text-ink-muted`}>Based in</dt>
                        <dd className="meta mt-2 text-ink">{identity.location}</dd>
                      </div>
                    ) : null}
                    {identity.currentFocus ? (
                      <div>
                        <dt className={`label flex items-center gap-2 text-ink-muted`}>
                          <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                          Right now
                        </dt>
                        <dd className="mt-2 text-small text-ink-muted">
                          <MarkdownText text={identity.currentFocus} />
                        </dd>
                      </div>
                    ) : null}
                    {identity.interests?.length ? (
                      <div>
                        <dt className={`label text-ink-muted`}>Outside work</dt>
                        <dd className="meta mt-2 text-ink">{identity.interests.join(' / ')}</dd>
                      </div>
                    ) : null}
                  </dl>
                </div>
              </div>
            </div>
          </Container>
        </Section>

        {/* CAREER: the one place a long vertical run is the point, so it gets a rail and folds. */}
        {hasCareer ? (
          <Section tone="surface" spacing="none" className="relative py-(--space-section-compact)" aria-labelledby="about-career">
            <Container width="wide">
              <div>
                <ChapterHead label="Career" id="about-career" />
              </div>
              <div className="mt-10 lg:mt-14">
                <CareerTimeline entries={career} />
              </div>
            </Container>
          </Section>
        ) : null}

        {/* SKILLS: reference material, so it is set as a working window rather than prose. */}
        {hasSkills ? (
          <Section tone="strong" spacing="none" className="grain relative py-(--space-section-compact)" aria-labelledby="about-skills">
            <Container width="wide">
              <div>
                <ChapterHead label="Skills" id="about-skills" />
              </div>
              <div className="mt-10 lg:mt-14">
                <SkillsExplorer groups={skillGroups} icons={skillIcons(skillGroups.flatMap((group) => group.names))} />
              </div>
            </Container>
          </Section>
        ) : null}

      </main>
    </>
  )
}
