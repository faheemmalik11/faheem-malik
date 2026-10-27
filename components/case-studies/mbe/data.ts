// Fictional records for the MBE illustration. No real customers, staff or figures. They agree
// with each other: a customer's deal, the sale matched to its quote, the campaign that targets
// them and the salesperson credited with the win all belong to the same thread.

export type Salesperson = {
  id: string
  name: string
  wonValue: string
  wonCount: number
  pipelineValue: string
  pipelineCount: number
  /** Pipeline value as a share of the largest, for the comparison bars. */
  pipelineShare: number
  averageOrder: string
  weeklyWon: number[]
}

export type Customer = {
  id: string
  company: string
  email: string
  salesperson: string
  division: 'Trade' | 'Retail'
}

export type Deal = {
  id: string
  customer: string
  subject: string
  type: 'Supply' | 'Installation'
  value: string
  quoted: string
  lastFollowUp: string
  followUps: number
  confidence: number
  reminder: 'Today' | null
}

export type MatchState = 'matched' | 'review'

export type Candidate = {
  quote: string
  value: string
  date: string
  customerMatch: boolean
  valueMatch: boolean
  salespersonMatch: boolean
}

export type Sale = {
  id: string
  customer: string
  date: string
  value: string
  type: 'Supply' | 'Installation'
  state: MatchState
  matchedQuote?: string
  candidates: Candidate[]
}

export type Recipient = {
  id: string
  customer: string
  lastWon: string
  product: string
  consent: boolean
  stepsDone: number
}

export const tenant = { label: 'Tenant', value: 'Fieldstone Supply' }

export const salespeople: Salesperson[] = [
  {
    id: 's-tara',
    name: 'Tara K',
    wonValue: '£56.2k',
    wonCount: 4,
    pipelineValue: '£518k',
    pipelineCount: 55,
    pipelineShare: 0.86,
    averageOrder: '£14.1k',
    weeklyWon: [3, 5, 2, 6, 4, 8, 5, 7],
  },
  {
    id: 's-ellis',
    name: 'Ellis R',
    wonValue: '£16.8k',
    wonCount: 4,
    pipelineValue: '£602k',
    pipelineCount: 137,
    pipelineShare: 1,
    averageOrder: '£4.2k',
    weeklyWon: [2, 1, 3, 2, 4, 3, 2, 4],
  },
  {
    id: 's-noor',
    name: 'Noor A',
    wonValue: '£7.0k',
    wonCount: 3,
    pipelineValue: '£349k',
    pipelineCount: 54,
    pipelineShare: 0.58,
    averageOrder: '£2.3k',
    weeklyWon: [1, 0, 2, 1, 1, 2, 1, 3],
  },
  {
    id: 's-devon',
    name: 'Devon L',
    wonValue: '£0',
    wonCount: 0,
    pipelineValue: '£111k',
    pipelineCount: 31,
    pipelineShare: 0.18,
    averageOrder: '£0',
    weeklyWon: [0, 1, 0, 0, 1, 0, 0, 1],
  },
]

export const customers: Customer[] = [
  { id: 'c-harlow', company: 'Harlow Storage Ltd', email: 'o•••@harlowstorage.example', salesperson: 's-tara', division: 'Trade' },
  { id: 'c-brightline', company: 'Brightline Fabrication', email: 'p•••@brightline.example', salesperson: 's-ellis', division: 'Trade' },
  { id: 'c-northgate', company: 'Northgate Logistics', email: 'a•••@northgate.example', salesperson: 's-noor', division: 'Trade' },
  { id: 'c-pennine', company: 'Pennine Tools', email: 'j•••@pennine.example', salesperson: 's-ellis', division: 'Retail' },
  { id: 'c-kestrel', company: 'Kestrel Print', email: 'm•••@kestrelprint.example', salesperson: 's-tara', division: 'Retail' },
  { id: 'c-aldwych', company: 'Aldwych Joinery', email: 'r•••@aldwych.example', salesperson: 's-noor', division: 'Trade' },
]

export const deals: Deal[] = [
  {
    id: 'd-4102',
    customer: 'c-harlow',
    subject: 'Longspan racking quotation',
    type: 'Supply',
    value: '£2,290.00',
    quoted: '09/10',
    lastFollowUp: '15/10',
    followUps: 2,
    confidence: 4,
    reminder: null,
  },
  {
    id: 'd-4107',
    customer: 'c-brightline',
    subject: 'Workbench fit-out',
    type: 'Supply',
    value: '£1,824.00',
    quoted: '12/10',
    lastFollowUp: '19/10',
    followUps: 1,
    confidence: 3,
    reminder: 'Today',
  },
  {
    id: 'd-4115',
    customer: 'c-northgate',
    subject: 'Mezzanine floor enquiry',
    type: 'Installation',
    value: '£8,520.00',
    quoted: '18/10',
    lastFollowUp: '20/10',
    followUps: 3,
    confidence: 2,
    reminder: 'Today',
  },
  {
    id: 'd-4098',
    customer: 'c-pennine',
    subject: 'Shelving, repeat order',
    type: 'Supply',
    value: '£1,350.00',
    quoted: '02/10',
    lastFollowUp: '06/10',
    followUps: 3,
    confidence: 5,
    reminder: null,
  },
]

export const sales: Sale[] = [
  {
    id: 'sale-8405',
    customer: 'c-harlow',
    date: '10/10',
    value: '£2,290.00',
    type: 'Supply',
    state: 'matched',
    matchedQuote: '128713',
    candidates: [
      { quote: '128713', value: '£2,290.00', date: '09/10', customerMatch: true, valueMatch: true, salespersonMatch: true },
      { quote: '128250', value: '£760.00', date: '02/10', customerMatch: true, valueMatch: false, salespersonMatch: true },
    ],
  },
  {
    id: 'sale-8409',
    customer: 'c-pennine',
    date: '07/10',
    value: '£1,350.00',
    type: 'Supply',
    state: 'matched',
    matchedQuote: '126901',
    candidates: [
      { quote: '126901', value: '£1,350.00', date: '02/10', customerMatch: true, valueMatch: true, salespersonMatch: true },
    ],
  },
  {
    id: 'sale-8412',
    customer: 'c-brightline',
    date: '17/10',
    value: '£1,824.00',
    type: 'Supply',
    state: 'review',
    candidates: [
      { quote: '128250', value: '£1,824.00', date: '12/10', customerMatch: true, valueMatch: true, salespersonMatch: true },
      { quote: '128198', value: '£1,790.00', date: '30/09', customerMatch: true, valueMatch: false, salespersonMatch: true },
    ],
  },
]

export const workflow = [
  { day: 0, name: 'Thank-you email', action: 'Email', how: 'Automatic' },
  { day: 14, name: 'Check-in call', action: 'Call task', how: 'Manual' },
  { day: 60, name: 'Repeat-order offer', action: 'Email', how: 'Automatic' },
] as const

export const campaign = {
  name: 'Q4 repeat racking',
  query: [
    { label: 'Company', value: 'Fieldstone Supply' },
    { label: 'Product', value: 'Racking, Shelving' },
    { label: 'Data source', value: 'Won' },
    { label: 'Value range', value: '£1,000 to £3,000' },
    { label: 'Handling', value: 'Adhere to GDPR' },
  ],
}

export const recipients: Recipient[] = [
  { id: 'r-harlow', customer: 'c-harlow', lastWon: 'Oct 2026', product: 'Longspan racking', consent: true, stepsDone: 1 },
  { id: 'r-pennine', customer: 'c-pennine', lastWon: 'Oct 2026', product: 'Shelving', consent: true, stepsDone: 2 },
  { id: 'r-kestrel', customer: 'c-kestrel', lastWon: 'Jun 2026', product: 'Shelving', consent: true, stepsDone: 0 },
  { id: 'r-aldwych', customer: 'c-aldwych', lastWon: 'May 2026', product: 'Workbenches', consent: false, stepsDone: 0 },
]
