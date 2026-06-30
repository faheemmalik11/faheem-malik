// Auto-aggregates all schema types. sanity.config.ts imports `schema` from here.

import siteSettings from './siteSettings'
import project from './project'
import post from './post'
import testimonial from './testimonial'
import skill from './skill'
import service from './service'
import qualification from './qualification'
import demoVideo from './demoVideo'
import contactSubmission from './contactSubmission'
import seoMeta from './objects/seoMeta'

export const schemaTypes = [
  // Singletons
  siteSettings,

  // Documents
  project,
  post,
  testimonial,
  skill,
  service,
  qualification,
  demoVideo,
  contactSubmission,

  // Reusable objects
  seoMeta,
]
