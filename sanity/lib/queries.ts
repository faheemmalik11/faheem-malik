import { defineQuery } from 'next-sanity'

// GROQ lives here only. Pages and components consume the functions in `content.ts`.
//
// Two conventions from the content model are applied throughout:
//   - public content is filtered on `isVisible == true`
//   - `order` is optional, so every list has a deterministic fallback sort
//
// Ordering uses `coalesce(order, ORDER_LAST)` so unordered documents sort after
// ordered ones instead of landing in an undefined position, followed by a natural
// key and finally `_createdAt` so the sequence is stable across requests.
const ORDER_LAST = 999999

// GROQ slice ranges must be constant literals, so featured lists use a generous
// editorial cap here and the data functions trim to the count a page actually wants.
const FEATURED_CAP = 12

const VISIBLE = /* groq */ `isVisible == true`

// Images are small objects; returning the field whole gives the asset reference plus
// hotspot/crop, which is exactly what the image URL builder needs.
const SEO_FIELDS = /* groq */ `
  seo {
    metaTitle,
    metaDescription,
    ogTitle,
    ogDescription,
    ogImage,
    noIndex
  }
`

const PROJECT_CARD_FIELDS = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  tagline,
  coverImage,
  techStack,
  isFeatured,
  isClientWork,
  completedAt,
  role,
  "updatedAt": _updatedAt,
  "noIndex": seo.noIndex == true
`

const PROJECT_ORDER = /* groq */ `
  order(coalesce(order, ${ORDER_LAST}) asc, completedAt desc, _createdAt desc)
`

const POST_CARD_FIELDS = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  source,
  excerpt,
  coverImage,
  externalUrl,
  tags,
  publishedAt,
  isFeatured,
  "hasVideo": defined(video.embedUrl) || defined(video.videoFile.asset),
  "videoThumbnail": video.thumbnail,
  video {
    videoType,
    "fileUrl": videoFile.asset->url,
    embedUrl,
    thumbnail,
    caption
  },
  "noIndex": seo.noIndex == true
`

// Writing is chronological by nature; `post` has no order field.
const POST_ORDER = /* groq */ `order(publishedAt desc, _createdAt desc)`

/** Identity and site-wide content. Singleton, fetched by its fixed document ID. */
export const siteSettingsQuery = defineQuery(/* groq */ `
  *[_id == "siteSettings"][0] {
    name,
    alternateName,
    tagline,
    heroStatement,
    homeHeadline,
    homeIntro,
    bio,
    avatar,
    availability,
    location,
    email,
    phone,
    calLink,
    "resumeUrl": resumeFile.asset->url,
    interests,
    stats[] { value, label },
    currentFocus,
    personalMedia,
    socialLinks[isVisible == true] {
      platform,
      label,
      url
    },
    "mediumUsername": integrations.mediumUsername,
    ${SEO_FIELDS},
    "aboutSeo": aboutSeo { metaTitle, metaDescription, ogTitle, ogDescription }
  }
`)

/** Homepage exhibition. Featured projects, falling back to nothing if none are marked. */
export const featuredProjectsQuery = defineQuery(/* groq */ `
  *[_type == "project" && ${VISIBLE} && isFeatured == true] | ${PROJECT_ORDER} [0...${FEATURED_CAP}] {
    ${PROJECT_CARD_FIELDS}
  }
`)

/** The full `/projects` collection. */
export const projectsQuery = defineQuery(/* groq */ `
  *[_type == "project" && ${VISIBLE}] | ${PROJECT_ORDER} {
    ${PROJECT_CARD_FIELDS}
  }
`)

/**
 * A single project story, including the flexible story sections and media the
 * detail page needs, plus any visible testimonials that reference this project so
 * quotes can appear in context rather than on a wall.
 */
export const projectBySlugQuery = defineQuery(/* groq */ `
  *[_type == "project" && ${VISIBLE} && slug.current == $slug][0] {
    ${PROJECT_CARD_FIELDS},
    tags,
    liveUrl,
    repoUrl,
    gallery,
    video {
      videoType,
      "fileUrl": videoFile.asset->url,
      embedUrl,
      thumbnail,
      caption
    },
    storySections[] {
      heading,
      body
    },
    "testimonials": *[_type == "testimonial" && ${VISIBLE} && references(^._id)] | order(coalesce(order, ${ORDER_LAST}) asc, _createdAt desc) {
      _id,
      authorName,
      authorTitle,
      company,
      authorAvatar,
      content,
      sourcePlatform
    },
    "services": *[_type == "service" && ${VISIBLE} && caseStudy._ref == ^._id] | order(coalesce(order, ${ORDER_LAST}) asc) {
      title,
      "slug": slug.current
    },
    ${SEO_FIELDS}
  }
`)

/** Homepage writing preview: featured first, then most recent. */
export const featuredWritingQuery = defineQuery(/* groq */ `
  *[_type == "post" && ${VISIBLE}] | order(coalesce(isFeatured, false) desc, publishedAt desc, _createdAt desc) [0...${FEATURED_CAP}] {
    ${POST_CARD_FIELDS}
  }
`)

/**
 * The `/blog` collection. Includes externally-sourced entries so the original
 * source is preserved; the application unifies presentation, not the query.
 */
export const writingQuery = defineQuery(/* groq */ `
  *[_type == "post" && ${VISIBLE}] | ${POST_ORDER} {
    ${POST_CARD_FIELDS}
  }
`)

/**
 * The /talks library: blog posts with a playable video. Talk-specific fields (length,
 * delivery date) live on the video; everything else is the post's own content.
 */
export const talksQuery = defineQuery(/* groq */ `
  *[_type == "post" && ${VISIBLE} && (defined(video.embedUrl) || defined(video.videoFile.asset))]
    | order(coalesce(video.deliveredAt, publishedAt) desc) {
    _id,
    title,
    excerpt,
    publishedAt,
    "thumbnail": coalesce(video.thumbnail, coverImage),
    video {
      videoType,
      "fileUrl": videoFile.asset->url,
      embedUrl,
      caption,
      duration,
      deliveredAt
    }
  }
`)

/** A native post's own page. External-source posts link out and have no detail route. */
export const nativePostBySlugQuery = defineQuery(/* groq */ `
  *[_type == "post" && ${VISIBLE} && source == "native" && slug.current == $slug][0] {
    ${POST_CARD_FIELDS},
    // A video block's uploaded file is a reference; resolve it to a URL here so the page
    // does not need a second query.
    body[] {
      ...,
      _type == "videoMedia" => { "fileUrl": videoFile.asset->url }
    },
    transcript,
    ${SEO_FIELDS}
  }
`)

/** Journey/About timeline. Current entries first, then reverse-chronological. */
export const journeyEntriesQuery = defineQuery(/* groq */ `
  *[_type == "journeyEntry" && ${VISIBLE}] | order(coalesce(order, ${ORDER_LAST}) asc, coalesce(isCurrent, false) desc, coalesce(endDate, startDate) desc, _createdAt desc) {
    _id,
    type,
    title,
    institution,
    location,
    startDate,
    endDate,
    isCurrent,
    description,
    credentialUrl
  }
`)

/** Supporting skills summary. No proficiency exists in the model by design. */
export const skillsQuery = defineQuery(/* groq */ `
  *[_type == "skill" && ${VISIBLE}] | order(coalesce(order, ${ORDER_LAST}) asc, category asc, name asc) {
    _id,
    name,
    category
  }
`)

/** Reusable quotes, with their project association kept for contextual placement. */
export const testimonialsQuery = defineQuery(/* groq */ `
  *[_type == "testimonial" && ${VISIBLE}] | order(coalesce(order, ${ORDER_LAST}) asc, _createdAt desc) {
    _id,
    authorName,
    authorTitle,
    company,
    authorAvatar,
    content,
    sourcePlatform,
    sourceUrl,
    rating,
    reviewDate,
    relatedProject-> {
      title,
      "slug": slug.current
    }
  }
`)

/** Optional services. An empty result means the section simply does not render. */
export const servicesQuery = defineQuery(/* groq */ `
  *[_type == "service" && ${VISIBLE}] | order(coalesce(order, ${ORDER_LAST}) asc, title asc) {
    _id,
    title,
    "slug": slug.current,
    category,
    icon,
    description,
    painPoints[] { title, text },
    fixes[] { title, text },
    risks[] { title, text },
    "caseStudy": select(caseStudy->isVisible == true => caseStudy->{ title, "slug": slug.current })
  }
`)
