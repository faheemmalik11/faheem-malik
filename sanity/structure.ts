import type { StructureResolver } from 'sanity/structure'

// Custom Studio sidebar:
// - Site Settings is pinned as a true singleton (click straight into the one document, no list/create-new)
// - Everything else is a normal document list, grouped logically
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Site Settings')
        .id('siteSettings')
        .child(
          S.document()
            .schemaType('siteSettings')
            .documentId('siteSettings') // fixed document ID — enforces singleton
        ),
      S.divider(),
      S.documentTypeListItem('project').title('Projects'),
      S.documentTypeListItem('post').title('Posts (Blog + LinkedIn)'),
      S.documentTypeListItem('demoVideo').title('Demo Videos'),
      S.divider(),
      S.documentTypeListItem('testimonial').title('Testimonials'),
      S.documentTypeListItem('service').title('Services'),
      S.documentTypeListItem('skill').title('Skills'),
      S.documentTypeListItem('qualification').title('Qualifications'),
      S.divider(),
      S.documentTypeListItem('contactSubmission').title('Contact Submissions'),
    ])

// Fixed document IDs used by the singleton pattern above and in Studio actions config.
export const SINGLETON_TYPES = new Set(['siteSettings'])
export const SINGLETON_IDS = new Set(['siteSettings'])
