// Fictional records for the Alba Homes illustration. None of this is client data. It follows
// the real system's rules: findings need a person, a letter is only sent by a person, a paid
// request needs approval first, and each team's task is raised by the work before it.

export type Status = 'open' | 'requested' | 'overdue' | 'review' | 'received'

export type Doc = {
  id: string
  name: string
  source: 'Owner' | 'Authority'
  required: boolean
  status: Status
  fee?: string
  /** Something the check found that a person has to resolve before marking it reviewed. */
  finding?: { headline: string; detail: string }
  values: Array<{ label: string; value: string }>
}

export const property = 'Birkenhof 8'

export const documents: Doc[] = [
  {
    id: 'register',
    name: 'Land register extract',
    source: 'Authority',
    required: true,
    status: 'review',
    finding: {
      headline: 'The owner does not match the one on file',
      detail: 'Document: Hanna Vogt-Reimers. On file: Hanna Reimers.',
    },
    values: [
      { label: 'Issued', value: '02.12.2026' },
      { label: 'Parcel', value: '114/7' },
    ],
  },
  {
    id: 'energy',
    name: 'Energy certificate',
    source: 'Owner',
    required: true,
    status: 'received',
    values: [
      { label: 'Valid until', value: '30.06.2034' },
      { label: 'Energy class', value: 'B' },
    ],
  },
  {
    id: 'encumbrance',
    name: 'Encumbrance register',
    source: 'Authority',
    required: true,
    status: 'overdue',
    values: [{ label: 'Parcel', value: '114/7' }],
  },
  {
    id: 'plan',
    name: 'Floor plan',
    source: 'Owner',
    required: true,
    status: 'requested',
    values: [{ label: 'Pages', value: 'all present' }],
  },
  {
    id: 'permit',
    name: 'Building permit',
    source: 'Authority',
    required: false,
    status: 'open',
    fee: '48,00 €',
    values: [{ label: 'Approved in', value: '1996' }],
  },
  {
    id: 'site',
    name: 'Site plan',
    source: 'Authority',
    required: true,
    status: 'received',
    values: [
      { label: 'Issued', value: '18.11.2026' },
      { label: 'Parcel', value: '114/7' },
    ],
  },
  {
    id: 'area',
    name: 'Living area calculation',
    source: 'Owner',
    required: true,
    status: 'received',
    values: [
      { label: 'Living area', value: '142 m²' },
    ],
  },
  {
    id: 'fire',
    name: 'Fire safety certificate',
    source: 'Owner',
    required: false,
    status: 'open',
    values: [
      { label: 'Issued', value: '04.05.2021' },
    ],
  },
]

export type Task = { id: string; title: string; team: string; after: string | null }

/** `after: null` waits for every required document. */
export const tasks: Task[] = [
  { id: 'shoot', title: 'Plan the on-site shoot', team: 'Media', after: null },
  { id: 'teaser', title: 'Start the teaser', team: 'Social team', after: null },
  { id: 'draft', title: 'Start the exposé draft', team: 'Agent', after: null },
  { id: 'photos', title: 'Edit the photos', team: 'Photo editing', after: 'shoot' },
  { id: 'video', title: 'Cut the listing video', team: 'Video editor', after: 'shoot' },
  { id: 'finish', title: 'Finish the exposé', team: 'Agent', after: 'photos' },
  { id: 'marketing', title: 'Check the marketing start', team: 'Management', after: 'finish' },
]
