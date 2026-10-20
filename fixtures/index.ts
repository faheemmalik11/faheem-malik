/**
 * Development-only content fixtures.
 *
 * Everything exported here is fictional material for building and reviewing the site
 * before real content exists. It is NOT Faheem's biography, work history or clientele,
 * and must never be presented as fact.
 *
 * Isolation rule: production data functions (`sanity/lib/content.ts`, `lib/writing.ts`)
 * do not and must not import this directory. Fixtures are imported explicitly by
 * development or review code only — there is no automatic fallback when Sanity is
 * unavailable, because that would hide a real outage behind invented content.
 *
 * See ./README.md for the image limitation.
 */
export { devJourneyEntries } from './journey'
export { devServices, devServicesEmpty } from './services'
export { devSiteSettings, devSiteSettingsMinimal } from './site-settings'
export { devSkills } from './skills'
export { devTestimonials } from './testimonials'
export {
  devFeaturedProjectCards,
  devProjectCards,
  devProjects,
  devProjectsBySlug,
} from './projects'
export { devPostCards, devPosts, devPostsBySlug, devWritingFeed } from './writing'
