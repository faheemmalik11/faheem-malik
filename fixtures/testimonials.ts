import type { Testimonial } from '@/sanity/lib/types'

// Fictional people at fictional companies. Deliberately modest and specific rather
// than promotional, and none are attributed to a recognisable real organisation.
// `authorAvatar` is absent throughout — see fixtures/README.md.
export const devTestimonials: Testimonial[] = [
  {
    _id: 'dev-testimonial-ops-lead',
    authorName: 'Daniyal Ahmed',
    authorTitle: 'Operations manager',
    company: 'Meridian Logistics',
    content:
      'Sana spent the first week watching what our pickers actually did instead of telling us what the software should do. The report her job produces is the only one my supervisors read.',
    sourcePlatform: 'direct',
    relatedProject: {
      title: 'Warehouse slotting rewrite',
      slug: 'warehouse-slotting-rewrite',
    },
  },
  {
    _id: 'dev-testimonial-surveyor',
    authorName: 'Tomas Berg',
    authorTitle: 'Land surveyor',
    content:
      'I asked for a note app and got one that does not lose my notes when I drive through a valley. The conflict screen is still fiddly with gloves on.',
    sourcePlatform: 'email',
    relatedProject: {
      title: 'Offline-first field notes',
      slug: 'offline-first-field-notes',
    },
  },
  {
    // No related project and no author title: a quote that stands on its own.
    _id: 'dev-testimonial-colleague',
    authorName: 'Priya Nair',
    company: 'Hatchpoint Studio',
    content:
      'She is the person I want reviewing a migration. Slightly annoying about rollbacks, which is the correct amount.',
    sourcePlatform: 'linkedin',
  },
]
