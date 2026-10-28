import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ChapterHead } from '@/components/site/chapter-head'
import { MarkdownText } from '@/components/site/markdown-text'
import { PortraitPlaceholder } from '@/components/site/portrait-placeholder'
import { ReturnLink } from '@/components/site/return-link'
import { RichText } from '@/components/site/rich-text'
import { AboutServices, type ServiceEntry } from '@/components/site/about-services'
import { CareerTimeline, type CareerEntry } from '@/components/site/career-timeline'
import { SectionNav } from '@/components/site/section-nav'
import { SkillsExplorer } from '@/components/site/skills-explorer'
import { pixelFont } from '@/components/site/pixel-font'
import { pixel } from '@/components/site/writing-journal'
import { buildMetadata, shareImageUrl } from '@/lib/seo'
import { getIdentity, getJourney, getServiceList, getSkillList, usingFixtures } from '@/lib/dev-content'
import type { JourneyEntry } from '@/sanity/lib/types'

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
  const hasServices = services.length > 0
  const chapters = [
    { id: 'about-intro', label: 'About', show: true },
    { id: 'about-career', label: 'Career', show: hasCareer },
    { id: 'about-skills', label: 'Skills', show: hasSkills },
    { id: 'about-services', label: 'Services', show: hasServices },
  ]
    .filter((chapter) => chapter.show)
    .map((chapter, i) => ({ ...chapter, index: String(i + 1).padStart(2, '0') }))
  const number = (id: string) => chapters.find((chapter) => chapter.id === id)?.index ?? ''

  return (
    <>
      <SectionNav sections={chapters} />
      <main id="main" className={pixelFont.variable}>
        {/*
          ABOUT
          Who, where and what for, in one place: a portrait hung like a plate with its caption,
          the name and the claim in two voices, the story, and a fact sheet for the rest.
          Hairlines and cross marks frame it the way a drawing sheet is framed.
        */}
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
                <figcaption className={`${pixel} mt-5 flex items-center justify-between gap-4 text-ink-muted`}>
                  <span>Fig. 01</span>
                  {identity.location ? <span className="truncate text-ink">{identity.location}</span> : null}
                </figcaption>
              </figure>

              <div className="col-span-4 lg:col-span-8">
                <p id="about-intro" className="label flex items-center gap-3">
                  <span aria-hidden className="tabular-nums text-ink-subtle">01</span>
                  About
                  <span aria-hidden className="h-px flex-1 bg-line-strong" />
                </p>
                <h1 className="mt-6 text-h1 font-medium text-ink">{identity.name}</h1>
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
                        <dt className={`${pixel} text-ink-subtle`}>Based in</dt>
                        <dd className="meta mt-2 text-ink">{identity.location}</dd>
                      </div>
                    ) : null}
                    {identity.currentFocus ? (
                      <div>
                        <dt className={`${pixel} flex items-center gap-2 text-ink-subtle`}>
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
                        <dt className={`${pixel} text-ink-subtle`}>Away from the keyboard</dt>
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
          <Section tone="surface" spacing="none" className="relative pt-0 pb-(--space-section-compact)" aria-labelledby="about-career">
            <Container width="wide">
              <Break />
              <div className="mt-10">
                <ChapterHead index={number('about-career')} label="Career" id="about-career" />
              </div>
              <div className="mt-10 lg:mt-14">
                <CareerTimeline entries={career} />
              </div>
            </Container>
          </Section>
        ) : null}

        {/* SKILLS: reference material, so it is set as a working window rather than prose. */}
        {hasSkills ? (
          <Section tone="strong" spacing="none" className="grain relative pt-0 pb-(--space-section-compact)" aria-labelledby="about-skills">
            <Container width="wide">
              <Break />
              <div className="mt-10">
                <ChapterHead index={number('about-skills')} label="Skills" id="about-skills" />
              </div>
              <div className="mt-10 lg:mt-14">
                <SkillsExplorer groups={skillGroups} />
              </div>
            </Container>
          </Section>
        ) : null}

        <AboutServices services={services} index={number('about-services')} />
      </main>
    </>
  )
}

/** A hairline across the page with a cross mark at each end, where one chapter hands over to the next. */
function Break() {
  const cross =
    'size-[11px] bg-[linear-gradient(var(--color-ink-subtle),var(--color-ink-subtle))_center/1px_100%_no-repeat,linear-gradient(var(--color-ink-subtle),var(--color-ink-subtle))_center/100%_1px_no-repeat]'
  return (
    <div aria-hidden className="relative h-px bg-line-strong">
      <span className={`absolute -top-[5px] -left-[5px] ${cross}`} />
      <span className={`absolute -top-[5px] -right-[5px] ${cross}`} />
    </div>
  )
}
