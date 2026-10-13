import type { ProjectCard, SiteSettings } from '@/sanity/lib/types'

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
