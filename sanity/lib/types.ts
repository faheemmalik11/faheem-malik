import type { PortableTextBlock } from 'next-sanity'

import type { SanityImageSource } from './image'

// Application-facing shapes for the query projections in `queries.ts`. Hand-written
// on purpose: Sanity's typegen needs a schema extract that requires dataset
// credentials this repository does not carry yet, and it would generate far more
// than the site consumes.
//
// Every optional field below is optional in the schema too — keep these aligned with
// the projections rather than with the raw documents.

export type SanityImage = SanityImageSource

/** An image in `personalMedia`, which carries an author-supplied caption. */
export type CaptionedImage = SanityImage & {
  caption?: string
}

/** Project media, which may carry author-written alt text. */
export type DescribedImage = SanityImage & {
  alt?: string
}

export type SeoMeta = {
  metaTitle?: string
  metaDescription?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: SanityImage
  noIndex?: boolean
}

export type SocialLink = {
  platform: string
  label?: string
  url: string
}

export type SiteSettings = {
  name: string
  alternateName?: string
  tagline: string
  heroStatement?: string
  homeHeadline?: string
  homeIntro?: string
  bio?: PortableTextBlock[]
  avatar?: SanityImage
  availability?: 'open' | 'freelance' | 'booked' | 'selective'
  location?: string
  email?: string
  phone?: string
  calLink?: string
  resumeUrl?: string
  interests?: string[]
  stats?: Array<{ value: string; label: string }>
  currentFocus?: string
  personalMedia?: CaptionedImage[]
  socialLinks?: SocialLink[]
  mediumUsername?: string
  seo?: SeoMeta
  aboutSeo?: SeoMeta
}

export type ProjectCard = {
  _id: string
  title: string
  slug: string
  tagline?: string
  coverImage: DescribedImage
  techStack?: string[]
  isFeatured?: boolean
  isClientWork?: boolean
  completedAt?: string
  role?: string
  /** When the published document last changed. */
  updatedAt?: string
  noIndex?: boolean
}

/** One section of a project story. Headings are author-chosen free text. */
export type StorySection = {
  heading: string
  body: PortableTextBlock[]
}

export type VideoMedia = {
  videoType: 'file' | 'embed'
  /** Resolved from the uploaded file asset; absent when nothing was uploaded. */
  fileUrl?: string
  embedUrl?: string
  thumbnail?: SanityImage
  caption?: string
  /** Minutes and seconds, e.g. "1:36". */
  duration?: string
  /** A date (YYYY-MM-DD): when the talk was given. */
  deliveredAt?: string
}

/** A video in the /talks library, taken from the blog post that carries it. */
export type Talk = {
  _id: string
  title: string
  excerpt?: string
  publishedAt: string
  thumbnail?: SanityImage
  video: VideoMedia
}

/** A quote shown in context, e.g. inside the project it refers to. */
export type ProjectTestimonial = {
  _id: string
  authorName: string
  authorTitle?: string
  company?: string
  authorAvatar?: SanityImage
  content: string
  sourcePlatform?: string
}

export type Project = ProjectCard & {
  tags?: string[]
  liveUrl?: string
  repoUrl?: string
  gallery?: DescribedImage[]
  video?: VideoMedia
  storySections?: StorySection[]
  testimonials?: ProjectTestimonial[]
  /** Services that point at this project as their case study. */
  services?: Array<{ title: string; slug?: string }>
  seo?: SeoMeta
}

export type PostSource = 'native' | 'linkedin' | 'medium'

export type PostCard = {
  _id: string
  title: string
  slug?: string
  source: PostSource
  excerpt: string
  coverImage?: SanityImage
  externalUrl?: string
  tags?: string[]
  publishedAt: string
  isFeatured?: boolean
  noIndex?: boolean
  /** True when the post has a playable video, so lists can mark it. */
  hasVideo?: boolean
  /** The video's own thumbnail, shown beside the post in lists. */
  videoThumbnail?: SanityImage
  video?: VideoMedia
}

export type Post = PostCard & {
  body?: PortableTextBlock[]
  transcript?: string
  seo?: SeoMeta
}

export type JourneyEntryType =
  | 'experience'
  | 'education'
  | 'certification'
  | 'course'
  | 'award'
  | 'milestone'

export type JourneyEntry = {
  _id: string
  type: JourneyEntryType
  title: string
  institution?: string
  location?: string
  startDate?: string
  endDate?: string
  isCurrent?: boolean
  description?: string
  credentialUrl?: string
}

export type Skill = {
  _id: string
  name: string
  category: string
}

export type Testimonial = ProjectTestimonial & {
  sourceUrl?: string
  /** Out of 5. */
  rating?: number
  /** YYYY-MM-DD. */
  reviewDate?: string
  relatedProject?: {
    title: string
    slug?: string
  }
}

export type ServicePoint = { title: string; text: string }

export type Service = {
  _id: string
  title: string
  slug?: string
  category?: string
  icon?: SanityImage
  description?: string
  painPoints?: ServicePoint[]
  fixes?: ServicePoint[]
  risks?: ServicePoint[]
  caseStudy?: { title: string; slug: string } | null
}
