import type { JourneyEntry } from '@/sanity/lib/types'

// Fictional chronology covering experience, education, a certification and a
// milestone, including one ongoing role and entries with fields left out.
export const devJourneyEntries: JourneyEntry[] = [
  {
    _id: 'dev-journey-platform-lead',
    type: 'experience',
    title: 'Platform engineer',
    institution: 'Meridian Logistics',
    location: 'Karachi',
    startDate: '2023-08-01',
    isCurrent: true,
    description:
      'Data pipelines and internal tooling for warehouse operations. Most of my work is making other teams’ deploys less eventful.',
  },
  {
    _id: 'dev-journey-backend-dev',
    type: 'experience',
    title: 'Backend developer',
    institution: 'Hatchpoint Studio',
    location: 'Remote',
    startDate: '2021-02-01',
    endDate: '2023-07-31',
    description:
      'Agency work across six client codebases, which is where I learned to read someone else’s code before having opinions about it.',
  },
  {
    _id: 'dev-journey-first-job',
    type: 'experience',
    title: 'Junior developer',
    institution: 'Northline Freight',
    startDate: '2019-09-01',
    endDate: '2021-01-31',
    description: 'Maintained an inventory system older than I was as a developer.',
  },
  {
    _id: 'dev-journey-degree',
    type: 'education',
    title: 'BSc Computer Science',
    institution: 'University of Karachi',
    startDate: '2015-09-01',
    endDate: '2019-06-30',
  },
  {
    _id: 'dev-journey-postgres-cert',
    type: 'certification',
    title: 'Postgres administration',
    institution: 'Example Training Co.',
    endDate: '2024-05-01',
    credentialUrl: 'https://example.com/credentials/postgres-admin/sana-rafiq',
  },
  {
    _id: 'dev-journey-talk',
    type: 'milestone',
    title: 'First conference talk',
    institution: 'Karachi JS meetup',
    endDate: '2024-10-12',
    description:
      'Twenty minutes on why we deleted a route optimiser. More people wanted to talk about the deleting than the optimiser.',
  },
]
