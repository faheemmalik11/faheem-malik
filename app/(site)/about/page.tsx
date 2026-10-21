import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ReturnLink } from '@/components/site/return-link'
import { PortraitPlaceholder } from '@/components/site/portrait-placeholder'
import { RichText } from '@/components/site/rich-text'
import { AboutServices, type ServiceEntry } from '@/components/site/about-services'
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

  return (
    <main id="main">
      <Section spacing="default" as="header">
        <Container width="wide">
          <div className="grid grid-cols-4 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-x-8">
            <div className="col-span-4 lg:col-span-7">
              <ReturnLink href="/" label="Home" />
          <p className="label mt-6">About</p>
              <h1 className="mt-5 max-w-[16ch] text-h1 font-medium text-ink">
                {identity.name}
              </h1>
              {identity.heroStatement ? (
                <p className="mt-6 max-w-reading text-lead text-ink-muted">
                  <MarkdownText text={identity.heroStatement} />
                </p>
              ) : null}
            </div>

            <div className="col-span-4 lg:col-span-4 lg:col-start-9">
              <figure className="relative aspect-[3/2] overflow-hidden rounded-sm border border-line lg:aspect-[3/4]">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt={identity.name} className="size-full object-cover" />
                ) : (
                  <PortraitPlaceholder />
                )}
              </figure>
            </div>
          </div>
        </Container>
      </Section>

      {identity.bio?.length ? (
        <Section spacing="default">
          <Container width="wide">
            <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
              <div className="col-span-4 lg:col-span-7 lg:col-start-2">
                <RichText value={identity.bio} />
              </div>
            </div>
          </Container>
        </Section>
      ) : null}

      {identity.currentFocus || identity.interests?.length ? (
        <Section tone="surface" spacing="default">
          <Container width="wide">
            <div className="grid grid-cols-4 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-x-8">
              {identity.currentFocus ? (
                <div className="col-span-4 lg:col-span-6">
                  <p className="label">Right now</p>
                  <p className="mt-4 max-w-reading text-lead text-ink-muted">
                    <MarkdownText text={identity.currentFocus} />
                  </p>
                </div>
              ) : null}
              {identity.interests?.length ? (
                <div className="col-span-4 lg:col-span-4 lg:col-start-9">
                  <p className="label">Interests</p>
                  <ul className="mt-4 space-y-1.5">
                    {identity.interests.map((interest) => (
                      <li key={interest} className="meta">
                        {interest}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </Container>
        </Section>
      ) : null}

      {journey.length ? (
        <Section spacing="spacious">
          <Container width="wide">
            <p className="label">History</p>
            <ul className="mt-8">
              {journey.map((entry) => (
                <li
                  key={entry._id}
                  className="grid grid-cols-4 items-baseline gap-x-5 gap-y-1 border-t border-line py-6 lg:grid-cols-12 lg:gap-x-8"
                >
                  <span className="meta col-span-2 lg:col-span-2">{span(entry)}</span>
                  <div className="col-span-4 lg:col-span-7">
                    <h2 className="text-h3 font-medium text-ink">{entry.title}</h2>
                    {entry.institution ? (
                      <p className="meta mt-1">
                        {entry.institution}
                        {entry.location ? ` · ${entry.location}` : ''}
                      </p>
                    ) : null}
                    {entry.description ? (
                      <p className="mt-3 max-w-reading text-body text-ink-muted">
                        <MarkdownText text={entry.description} />
                      </p>
                    ) : null}
                    {entry.credentialUrl ? (
                      <p className="mt-3">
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
                  <span className="label col-span-2 lg:col-span-2 lg:text-right">
                    {typeLabels[entry.type] ?? entry.type}
                  </span>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {Object.keys(grouped).length ? (
        <Section tone="surface" spacing="default">
          <Container width="wide">
            <p className="label">Tools I reach for</p>
            <dl className="mt-8 grid grid-cols-4 gap-x-6 gap-y-8 lg:grid-cols-12 lg:gap-x-8">
              {Object.entries(grouped).map(([category, names]) => (
                <div key={category} className="col-span-2 lg:col-span-3">
                  <dt className="label">{categoryLabels[category] ?? category}</dt>
                  <dd className="meta mt-3 leading-relaxed">{names.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </Section>
      ) : null}

      <AboutServices services={services} />
    </main>
  )
}
