import type { SiteSettings } from '@/sanity/lib/types'

import { paragraph } from './helpers'

/**
 * Fictional persona used for development and design review. Deliberately not Faheem's
 * real details: nothing here should be read as a fact about him. Real content replaces
 * this in the dedicated phase of docs/BUILD_PLAN.md.
 *
 * `avatar` and `personalMedia` are intentionally absent — see fixtures/README.md.
 */
export const devSiteSettings: SiteSettings = {
  name: 'Faheem Malik',
  tagline: 'Backend and platform engineer',
  heroStatement:
    'I build the unglamorous parts of software and I like it when they stop being interesting.',
  bio: [
    paragraph(
      'bio1',
      'I started out maintaining a warehouse system that nobody wanted to touch, which turned out to be the best possible training. Most of what I know came from having to explain an outage to people who did not care about my architecture.',
    ),
    paragraph(
      'bio2',
      'These days I work mostly on data-heavy backends and the tooling around them. I care about systems that a small team can still reason about a year later.',
    ),
  ],
  availability: 'selective',
  location: 'Karachi, Pakistan',
  email: 'hello@example.com',
  calLink: 'https://example.com/schedule/sana/intro',
  resumeUrl: 'https://example.com/dev-fixtures/resume.pdf',
  interests: [
    'mechanical keyboards',
    'urban transit maps',
    'long-distance cycling',
    'Postgres internals',
  ],
  stats: [
    { value: '12', label: 'Projects delivered' },
    { value: '9', label: 'Clients served' },
  ],
  currentFocus:
    'Reading about query planners, and slowly rewriting a side project that schedules my cycling routes around the weather.',
  socialLinks: [
    { platform: 'github', url: 'https://example.com/github/sana-rafiq' },
    { platform: 'linkedin', url: 'https://example.com/linkedin/sana-rafiq' },
    { platform: 'medium', url: 'https://example.com/medium/@sana.rafiq' },
    { platform: 'other', label: 'Cycling log', url: 'https://example.com/sana/rides' },
  ],
  mediumUsername: 'sana.rafiq',
  seo: {
    metaTitle: 'Faheem Malik | Backend and platform engineer',
    metaDescription:
      'Backend and platform engineer working on data-heavy systems and the tooling around them.',
  },
}

/** Minimal variant: only the fields the content model actually requires. */
export const devSiteSettingsMinimal: SiteSettings = {
  name: 'Faheem Malik',
  tagline: 'Backend and platform engineer',
}
