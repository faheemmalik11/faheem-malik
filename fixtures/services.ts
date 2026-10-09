import type { Service } from '@/sanity/lib/types'

// Services are optional personal information and must not shape the architecture.
// `icon` is absent on both entries — see fixtures/README.md.
export const devServices: Service[] = [
  {
    _id: 'dev-service-backend',
    title: 'Backend and API work',
    category: 'backend',
    description:
      'Data-heavy services, schema design, and making existing backends easier to operate.',
  },
  {
    _id: 'dev-service-review',
    title: 'Codebase and migration review',
    category: 'consulting',
    description:
      'A short engagement to read an existing system and write down what is risky and what is fine.',
  },
]

/**
 * The empty-collection case. Services are optional, so a person using this structure
 * may offer none — the section should not render rather than showing a placeholder.
 */
export const devServicesEmpty: Service[] = []
