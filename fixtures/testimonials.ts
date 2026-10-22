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
    rating: 5,
    reviewDate: '2026-03-14',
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
    reviewDate: '2025-11-02',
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
    sourceUrl: 'https://example.com/recommendation',
  },
  {
    // A long review, to keep the layout honest about length.
    _id: 'dev-testimonial-long',
    authorName: 'Elena Varga',
    authorTitle: 'Founder',
    company: 'Northwind Bookings',
    content:
      'We came to her with a booking system that double-charged roughly one customer a week and nobody could say why. She spent two days reading logs before writing any code, found that a retry in the payment webhook was not idempotent, and fixed it with a change small enough to review over coffee. Then she wrote the runbook we still use when the provider has an outage. Communication was plain and regular, estimates were honest, and when something took longer she said so before we had to ask.',
    sourcePlatform: 'upwork',
    sourceUrl: 'https://example.com/upwork-review',
    rating: 4.9,
    reviewDate: '2026-06-20',
  },
]
