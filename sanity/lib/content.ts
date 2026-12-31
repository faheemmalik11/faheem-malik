import { sanityFetch } from './client'
import {
  featuredProjectsQuery,
  featuredWritingQuery,
  journeyEntriesQuery,
  nativePostBySlugQuery,
  projectBySlugQuery,
  projectsQuery,
  servicesQuery,
  siteSettingsQuery,
  skillsQuery,
  talksQuery,
  testimonialsQuery,
  writingQuery,
} from './queries'
import type {
  JourneyEntry,
  Post,
  PostCard,
  Project,
  ProjectCard,
  Service,
  SiteSettings,
  Skill,
  Talk,
  Testimonial,
} from './types'

// The data boundary: pages and components call these functions and never import the
// client or raw GROQ directly.
//
// Failure policy:
//   - Essential content (identity, projects, writing) lets errors propagate. Sanity is
//     the primary content source, so a real outage must not be disguised as an empty
//     site, and no content is ever invented as a substitute.
//   - Genuinely optional collections are isolated so one missing section cannot take
//     down unrelated content on the same page. The underlying error is still logged.

const DEFAULT_FEATURED_PROJECTS = 3
const DEFAULT_FEATURED_WRITING = 3

/**
 * Isolates an optional collection. Returns an empty array on failure — which the
 * content model already treats as "do not render this section" — after surfacing the
 * real error, so a broken query is diagnosable instead of silently invisible.
 */
async function optionalCollection<T>(
  label: string,
  load: () => Promise<T[]>,
): Promise<T[]> {
  try {
    return await load()
  } catch (error) {
    console.error(`[sanity] optional content "${label}" failed to load:`, error)
    return []
  }
}

/** Identity and site-wide settings. Returns null when the singleton is unpublished. */
export function getSiteSettings(): Promise<SiteSettings | null> {
  return sanityFetch<SiteSettings | null>(siteSettingsQuery)
}

export async function getFeaturedProjects(
  limit: number = DEFAULT_FEATURED_PROJECTS,
): Promise<ProjectCard[]> {
  const projects = await sanityFetch<ProjectCard[]>(featuredProjectsQuery)
  return projects.slice(0, limit)
}

export function getProjects(): Promise<ProjectCard[]> {
  return sanityFetch<ProjectCard[]>(projectsQuery)
}

/** Returns null when no visible project matches the slug, so routes can 404. */
export async function getProjectBySlug(slug: string): Promise<Project | null> {
  // Checked against the cached list first, so each made-up URL doesn't add its own cache entry.
  const projects = await getProjects()
  if (!projects.some((project) => project.slug === slug)) return null
  return sanityFetch<Project | null>(projectBySlugQuery, { slug })
}

export async function getFeaturedWriting(
  limit: number = DEFAULT_FEATURED_WRITING,
): Promise<PostCard[]> {
  const posts = await sanityFetch<PostCard[]>(featuredWritingQuery)
  return posts.slice(0, limit)
}

export function getTalks(): Promise<Talk[]> {
  return sanityFetch<Talk[]>(talksQuery)
}

export function getWriting(): Promise<PostCard[]> {
  return sanityFetch<PostCard[]>(writingQuery)
}

/** Returns null when no visible native post matches the slug, so routes can 404. */
export async function getNativePostBySlug(slug: string): Promise<Post | null> {
  // Checked against the cached list first, so each made-up URL doesn't add its own cache entry.
  const posts = await getWriting()
  if (!posts.some((post) => post.source === 'native' && post.slug === slug)) return null
  return sanityFetch<Post | null>(nativePostBySlugQuery, { slug })
}

export function getJourneyEntries(): Promise<JourneyEntry[]> {
  return sanityFetch<JourneyEntry[]>(journeyEntriesQuery)
}

export function getSkills(): Promise<Skill[]> {
  return optionalCollection('skills', () => sanityFetch<Skill[]>(skillsQuery))
}

export function getTestimonials(): Promise<Testimonial[]> {
  return optionalCollection('testimonials', () =>
    sanityFetch<Testimonial[]>(testimonialsQuery),
  )
}

export function getServices(): Promise<Service[]> {
  return optionalCollection('services', () => sanityFetch<Service[]>(servicesQuery))
}
