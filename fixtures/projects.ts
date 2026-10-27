import type { Project, ProjectCard } from '@/sanity/lib/types'

import { devImage, paragraph } from './helpers'

// Four fictional projects chosen to exercise the range the design has to survive:
// a long client story with lots of media, a mid-sized story, a short one, and a
// nearly-empty record where every optional field is missing.

/** Featured client work: five story sections, gallery, video, no public links. */
const slotting: Project = {
  _id: 'dev-project-slotting',
  title: 'Warehouse slotting rewrite',
  slug: 'warehouse-slotting-rewrite',
  tagline: 'Cutting pick times by changing where things live, not how fast people walk.',
  coverImage: devImage('slottingcover'),
  techStack: ['TypeScript', 'Postgres', 'Python', 'Docker'],
  tags: ['Client Work', 'Backend'],
  role: 'Backend lead for modelling, rollout, and the on-call aftermath',
  isFeatured: true,
  isClientWork: true,
  completedAt: '2025-04-30',
  gallery: [
    devImage('slottinggallery1'),
    devImage('slottinggallery2', '1200x1600'),
    devImage('slottinggallery3'),
  ],
  video: {
    videoType: 'embed',
    embedUrl: 'https://example.com/video/slotting-walkthrough',
    caption: 'A pick route before and after re-slotting.',
  },
  storySections: [
    {
      heading: 'Everyone blamed the pickers',
      body: [
        paragraph(
          'sl1a',
          'The brief was to make the picking app faster. Pickers were missing targets and the assumption was that the handheld scanners were too slow.',
        ),
        paragraph(
          'sl1b',
          'We instrumented a week of routes before touching anything. The app accounted for a small fraction of the time. Walking accounted for most of it.',
        ),
      ],
    },
    {
      heading: 'The three-week detour',
      body: [
        paragraph(
          'sl2a',
          'I spent three weeks building a route optimiser that found genuinely shorter paths through the aisles. It was the most interesting thing I built that year and it made almost no difference, because the bottleneck was that fast-moving items were scattered across the far end of the building.',
        ),
      ],
    },
    {
      heading: 'What the data actually said',
      body: [
        paragraph(
          'sl3a',
          'Roughly a fifth of the catalogue accounted for most of the picks. Those items had been placed by whoever unpacked them, years earlier, and never moved.',
        ),
        paragraph(
          'sl3b',
          'The fix was not an algorithm. It was a nightly job that proposed which items should move closer to dispatch, and a report a supervisor could overrule.',
        ),
      ],
    },
    {
      heading: 'Why we deleted the optimiser',
      body: [
        paragraph(
          'sl4a',
          'Keeping it would have meant maintaining two models of the warehouse. We removed it before launch. Deleting three weeks of my own work was the right call and I still think about it.',
        ),
      ],
    },
    {
      heading: 'Where it ended up',
      body: [
        paragraph(
          'sl5a',
          'Average pick time came down meaningfully over the first two months, and the supervisors kept overruling about one suggestion in ten, which is roughly what we hoped for, since it meant they were reading them.',
        ),
      ],
    },
  ],
  seo: {
    metaTitle: 'Warehouse slotting rewrite',
    metaDescription:
      'Reducing warehouse pick times by relocating fast-moving stock rather than optimising routes.',
  },
}

/** Featured side project: three sections, one gallery image, no video, public links. */
const fieldNotes: Project = {
  _id: 'dev-project-field-notes',
  title: 'Offline-first field notes',
  slug: 'offline-first-field-notes',
  tagline: 'A note app for surveyors who lose signal for days at a time.',
  coverImage: devImage('fieldnotescover'),
  techStack: ['React Native', 'SQLite', 'TypeScript'],
  tags: ['Side Project', 'Mobile'],
  role: 'Sole developer',
  isFeatured: true,
  isClientWork: false,
  completedAt: '2024-11-15',
  liveUrl: 'https://example.com/field-notes',
  repoUrl: 'https://example.com/github/sana-rafiq/field-notes',
  gallery: [devImage('fieldnotesgallery1', '1200x800')],
  storySections: [
    {
      heading: 'Sync is the whole product',
      body: [
        paragraph(
          'fn1a',
          'A friend doing land surveys kept losing a day of notes whenever his phone decided to help. Everything else about the app was easy; the merge behaviour was the product.',
        ),
      ],
    },
    {
      heading: 'Last-write-wins was not good enough',
      body: [
        paragraph(
          'fn2a',
          'Two people editing the same site on the same day is normal in survey work. Silently dropping one of them is not. I ended up keeping both versions and showing a conflict the user resolves in the field, while they still remember what they meant.',
        ),
      ],
    },
    {
      heading: 'What I would change',
      body: [
        paragraph(
          'fn3a',
          'The conflict UI is still too wordy on a phone in bright sunlight. That is the next thing I want to fix.',
        ),
      ],
    },
  ],
}

/** Not featured: two short sections, no gallery, no video, repo only. */
const transit: Project = {
  _id: 'dev-project-transit',
  title: 'Transit delay notifier',
  slug: 'transit-delay-notifier',
  tagline: 'Tells me whether to leave now or finish my coffee.',
  coverImage: devImage('transitcover', '1400x1050'),
  techStack: ['Go', 'Redis'],
  role: 'Sole developer',
  isFeatured: false,
  completedAt: '2024-02-20',
  repoUrl: 'https://example.com/github/sana-rafiq/transit-delay',
  storySections: [
    {
      heading: 'Built for exactly one person',
      body: [
        paragraph(
          'tr1a',
          'It watches two bus routes and sends one notification in the morning. It has no settings screen because I am the only user and I can edit the config file.',
        ),
      ],
    },
    {
      heading: 'The feed lies sometimes',
      body: [
        paragraph(
          'tr2a',
          'The published arrival times disagree with reality often enough that I now keep a rolling average of how wrong each stop usually is, and adjust.',
        ),
      ],
    },
  ],
}

/**
 * Sparse edge case: required fields only. No tagline, tech stack, role, dates, tags,
 * links, gallery, video, SEO — and a single-section story.
 */
const ledger: Project = {
  _id: 'dev-project-ledger',
  title: 'Ledger reconciler',
  slug: 'ledger-reconciler',
  coverImage: devImage('ledgercover'),
  storySections: [
    {
      heading: 'A script that became a tool',
      body: [
        paragraph(
          'lg1a',
          'It started as a one-off reconciliation script and three people now run it monthly, which means it needs tests it does not have yet.',
        ),
      ],
    },
  ],
}

/** Full project records, keyed for direct lookup by slug in development. */
export const devProjects: Project[] = [slotting, fieldNotes, transit, ledger]

export const devProjectsBySlug: Record<string, Project> = Object.fromEntries(
  devProjects.map((project) => [project.slug, project]),
)

/** Collection/card view, matching what the list queries project. */
export const devProjectCards: ProjectCard[] = devProjects.map(
  ({ _id, title, slug, tagline, coverImage, techStack, isFeatured, isClientWork, completedAt, role }) => ({
    _id,
    title,
    slug,
    tagline,
    coverImage,
    techStack,
    isFeatured,
    isClientWork,
    completedAt,
    role,
  }),
)

export const devFeaturedProjectCards: ProjectCard[] = devProjectCards.filter(
  (project) => project.isFeatured,
)
