import type { SiteSettings } from '@/sanity/lib/types'

export const availabilityLabel: Record<NonNullable<SiteSettings['availability']>, string> = {
  open: 'Open to work',
  freelance: 'Freelance only',
  booked: 'Fully booked',
  selective: 'Open to select projects',
}
