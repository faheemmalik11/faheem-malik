// Fictional records for the Pro Football Academy illustration. No real players or academy.
// They agree with each other: a player's uploads, the jobs those uploads became, and the
// progress those sessions fed all belong to the same account.

export type LinkState = 'linked' | 'ready' | 'taken' | 'expired'

export type Player = {
  id: string
  name: string
  age: number
  group: string
  position: string
  academyId: string
  email: string
  link: LinkState
}

export type Upload = {
  id: string
  player: string
  file: string
  size: string
  device: 'iOS' | 'Android'
  at: string
  /** Why an upload never became a job. */
  blocked?: string
}

export type JobState = 'done' | 'running' | 'queued' | 'retrying'

export type Job = {
  id: string
  upload: string
  state: JobState
  progress?: number
  worker?: string
  took?: string
  attempts: string
  steps: Array<{ label: string; pass: boolean | null }>
}

export type Progress = {
  player: string
  sessions: number
  drillSuccess: string
  rating: string
  weekly: number[]
  results: Array<{ opponent: string; score: string; outcome: 'W' | 'D' | 'L' }>
}

export const players: Player[] = [
  {
    id: 'p-john',
    name: 'John Smith',
    age: 12,
    group: 'U12',
    position: 'Midfielder',
    academyId: 'JOHN-SMITH-101',
    email: 'j•••@smithfamily.example',
    link: 'linked',
  },
  {
    id: 'p-robert',
    name: 'Robert Smith',
    age: 9,
    group: 'U9',
    position: 'Winger',
    academyId: 'ROBERT-SMITH-114',
    email: 'j•••@smithfamily.example',
    link: 'linked',
  },
  {
    id: 'p-ava',
    name: 'Ava Smith',
    age: 11,
    group: 'U11',
    position: 'Goalkeeper',
    academyId: 'AVA-SMITH-131',
    email: 'j•••@smithfamily.example',
    link: 'ready',
  },
  {
    id: 'p-maddy',
    name: 'Maddy Smith',
    age: 7,
    group: 'U7',
    position: 'Forward',
    academyId: 'MADDY-SMITH-122',
    email: 'k•••@smithfamily.example',
    link: 'taken',
  },
  {
    id: 'p-joe',
    name: 'Joe Smith',
    age: 16,
    group: 'U16',
    position: 'Defender',
    academyId: 'JOE-SMITH-087',
    email: 'j•••@smithfamily.example',
    link: 'expired',
  },
]

export const linkCopy: Record<LinkState, { label: string; meaning: string }> = {
  linked: {
    label: 'Linked',
    meaning: 'This app account now owns the academy profile. Uploads and progress go to it.',
  },
  ready: {
    label: 'Ready to link',
    meaning: 'Found by the verified email. One tap links the profile to this account.',
  },
  taken: {
    label: 'Already linked',
    meaning: 'Linked to another app account. Shown, not offered, so a profile never has two owners.',
  },
  expired: {
    label: 'Subscription expired',
    meaning: 'The academy profile exists but its plan has lapsed, so it cannot be linked until it is renewed.',
  },
}

export const uploads: Upload[] = [
  { id: 'u-1', player: 'p-john', file: 'rondo-passing.mov', size: '248 MB', device: 'iOS', at: '14:28' },
  { id: 'u-2', player: 'p-john', file: 'warmup-ladder.mov', size: '1.2 GB', device: 'iOS', at: '14:03' },
  { id: 'u-3', player: 'p-john', file: 'first-touch.mp4', size: '96 MB', device: 'Android', at: '13:02' },
  { id: 'u-4', player: 'p-robert', file: 'dribble-gates.mov', size: '180 MB', device: 'iOS', at: '12:40' },
  {
    id: 'u-5',
    player: 'p-robert',
    file: 'keepy-uppy.webm',
    size: '64 MB',
    device: 'Android',
    at: '11:15',
    blocked: 'Refused on the phone: WebM is not a supported source',
  },
]

export const jobs: Job[] = [
  {
    id: 'job_8923',
    upload: 'u-1',
    state: 'running',
    progress: 0.64,
    worker: 'worker-2',
    attempts: '1 of 3',
    steps: [
      { label: 'ffprobe: 1080p, 2m 41s, HEVC', pass: true },
      { label: 'H.264 1080p / 720p rendered', pass: true },
      { label: '480p rendering, 64%', pass: null },
      { label: 'HLS playlist pending', pass: null },
    ],
  },
  {
    id: 'job_8922',
    upload: 'u-2',
    state: 'retrying',
    worker: 'worker-1',
    attempts: '2 of 3',
    steps: [
      { label: 'Attempt 1: worker restarted mid-encode', pass: false },
      { label: 'Retry in 30s with backoff', pass: null },
      { label: 'Source kept, nothing re-uploaded', pass: true },
    ],
  },
  {
    id: 'job_8921',
    upload: 'u-3',
    state: 'done',
    worker: 'worker-3',
    took: '1m 12s',
    attempts: '1 of 3',
    steps: [
      { label: 'ffprobe: 720p, 58s, H.264', pass: true },
      { label: '720p / 480p rendered', pass: true },
      { label: 'HLS playlist published', pass: true },
    ],
  },
  {
    id: 'job_8924',
    upload: 'u-4',
    state: 'queued',
    attempts: '0 of 3',
    steps: [
      { label: 'Waiting: 2 jobs ahead', pass: null },
      { label: 'Concurrency 3 per worker', pass: null },
    ],
  },
]

export const progress: Progress[] = [
  {
    player: 'p-john',
    sessions: 12,
    drillSuccess: '+28%',
    rating: '4.6',
    weekly: [1, 1, 2, 2, 3, 1, 2, 3],
    results: [
      { opponent: 'Northside FC', score: '3–1', outcome: 'W' },
      { opponent: 'Harbour Rovers', score: '2–2', outcome: 'D' },
      { opponent: 'Valley United', score: '1–0', outcome: 'W' },
    ],
  },
  {
    player: 'p-robert',
    sessions: 3,
    drillSuccess: 'Not yet',
    rating: 'Not yet',
    weekly: [0, 0, 0, 0, 0, 1, 1, 1],
    results: [{ opponent: 'Parkside U9', score: '0–2', outcome: 'L' }],
  },
]
