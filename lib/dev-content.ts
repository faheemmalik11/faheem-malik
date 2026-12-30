import type { WritingItem } from '@/lib/writing'
import type {
  JourneyEntry,
  Post,
  Project,
  ProjectCard,
  Service,
  SiteSettings,
  Skill,
  Talk,
  Testimonial,
} from '@/sanity/lib/types'

/**
 * Content for real pages, with an explicit development escape hatch.
 *
 * The homepage has to be reviewable before a Sanity dataset is configured, but a
 * fallback that triggers on failure would hide a real outage behind invented content.
 * So fixtures are opt-in only, and never available in a production build:
 *
 *   PORTFOLIO_FIXTURES=on npm run dev
 *
 * With the flag off, these functions are the Sanity data functions — errors propagate
 * and an unpublished singleton still returns null. There is no provider abstraction
 * here, just one guard per piece of content the page needs.
 */
const useFixtures =
  process.env.NODE_ENV !== 'production' && process.env.PORTFOLIO_FIXTURES === 'on'

/** True only in development with the flag set. Pages use it to label fictional content. */
export const usingFixtures = useFixtures

export async function getIdentity(): Promise<SiteSettings | null> {
  if (useFixtures) {
    const { devSiteSettings } = await import('@/fixtures')
    return devSiteSettings
  }

  // Imported lazily so reviewing with fixtures does not require Sanity environment
  // variables, which sanity/lib/env.ts asserts at module load.
  const { getSiteSettings } = await import('@/sanity/lib/content')
  return getSiteSettings()
}

export async function getFeaturedWork(limit?: number): Promise<ProjectCard[]> {
  if (useFixtures) {
    const { devFeaturedProjectCards } = await import('@/fixtures')
    return typeof limit === 'number'
      ? devFeaturedProjectCards.slice(0, limit)
      : devFeaturedProjectCards
  }

  const { getFeaturedProjects } = await import('@/sanity/lib/content')
  return getFeaturedProjects(limit)
}

export async function getAllWork(): Promise<ProjectCard[]> {
  if (useFixtures) {
    const { devProjectCards } = await import('@/fixtures')
    return devProjectCards
  }

  const { getProjects } = await import('@/sanity/lib/content')
  return getProjects()
}

export async function getWorkBySlug(slug: string): Promise<Project | null> {
  if (useFixtures) {
    const { devProjectsBySlug, devTestimonials } = await import('@/fixtures')
    const project = devProjectsBySlug[slug]
    if (!project) return null

    // The real query attaches quotes that reference the project; fixtures keep the two
    // apart, so join them here to match what a page actually receives.
    const testimonials = devTestimonials.filter(
      (quote) => quote.relatedProject?.slug === slug,
    )

    return testimonials.length ? { ...project, testimonials } : project
  }

  const { getProjectBySlug } = await import('@/sanity/lib/content')
  return getProjectBySlug(slug)
}

/** The unified feed: Sanity writing plus Medium, already merged and sorted. */
export async function getWritingItems(): Promise<WritingItem[]> {
  if (useFixtures) {
    const { devWritingFeed } = await import('@/fixtures')
    return devWritingFeed
  }

  const { getWritingFeed } = await import('@/lib/writing')
  return getWritingFeed()
}

export async function getFeaturedWritingItems(limit = 3): Promise<WritingItem[]> {
  if (useFixtures) {
    const { devWritingFeed } = await import('@/fixtures')
    return devWritingFeed
      .slice()
      .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
      .slice(0, limit)
  }

  const { getFeaturedWritingFeed } = await import('@/lib/writing')
  return getFeaturedWritingFeed(limit)
}

/** Fixtures have no talks; the page shows its empty state. */
export async function getTalkItems(): Promise<Talk[]> {
  if (useFixtures) return []

  const { getTalks } = await import('@/sanity/lib/content')
  return getTalks()
}

export async function getNativePost(slug: string): Promise<Post | null> {
  if (useFixtures) {
    const { devPostsBySlug } = await import('@/fixtures')
    const post = devPostsBySlug[slug]
    return post && post.source === 'native' ? post : null
  }

  const { getNativePostBySlug } = await import('@/sanity/lib/content')
  return getNativePostBySlug(slug)
}

export async function getJourney(): Promise<JourneyEntry[]> {
  if (useFixtures) {
    const { devJourneyEntries } = await import('@/fixtures')
    return devJourneyEntries
  }

  const { getJourneyEntries } = await import('@/sanity/lib/content')
  return getJourneyEntries()
}

/** Visible testimonials in display order. Optional: a failed load renders no section. */
export async function getTestimonialList(): Promise<Testimonial[]> {
  if (useFixtures) {
    const { devTestimonials } = await import('@/fixtures')
    return devTestimonials
  }

  const { getTestimonials } = await import('@/sanity/lib/content')
  return getTestimonials()
}

export async function getSkillList(): Promise<Skill[]> {
  if (useFixtures) {
    const { devSkills } = await import('@/fixtures')
    return devSkills
  }

  const { getSkills } = await import('@/sanity/lib/content')
  return getSkills()
}

export async function getServiceList(): Promise<Service[]> {
  if (useFixtures) {
    const { devServices } = await import('@/fixtures')
    return devServices
  }

  const { getServices } = await import('@/sanity/lib/content')
  return getServices()
}
