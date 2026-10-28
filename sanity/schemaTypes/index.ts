// Auto-aggregates all schema types. sanity.config.ts imports `schema` from here.

import siteSettings from './siteSettings'
import project from './project'
import post from './post'
import testimonial from './testimonial'
import skill from './skill'
import service from './service'
import journeyEntry from './journeyEntry'
import contactSubmission from './contactSubmission'
import seoMeta from './objects/seoMeta'
import servicePoint from './objects/servicePoint'
import storySection from './objects/storySection'
import videoMedia from './objects/videoMedia'
import codeBlock from './objects/codeBlock'

export const schemaTypes = [
  // Singletons
  siteSettings,

  // Documents
  project,
  post,
  testimonial,
  skill,
  service,
  journeyEntry,
  contactSubmission,

  // Reusable objects
  seoMeta,
  servicePoint,
  storySection,
  videoMedia,
  codeBlock,
]
