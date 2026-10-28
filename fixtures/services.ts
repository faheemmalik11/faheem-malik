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
    painPoints: [
      { title: 'Pages and apps feel slow', text: 'Screens wait for the server, and the server waits for the database.' },
      { title: 'Fixing one thing breaks another', text: 'The API has grown without a clear structure, so every change feels risky.' },
    ],
    fixes: [
      { title: 'Faster database and server work', text: 'I find the slow queries and fix them with better structure and caching.' },
      { title: 'A clear, documented API', text: 'Each part has one job, and the way it works is written down.' },
    ],
    risks: [
      { title: 'Slowness gets worse as you grow', text: 'A system that is slow with a few users is slower with many.' },
    ],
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
