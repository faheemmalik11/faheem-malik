// Fictional records for the MBE illustration. No real customers, staff or figures. A deal's
// quote, its sale, the campaign that targets it and the salesperson credited with the win all
// belong to the same record, so moving a deal changes every panel that reads it.

export type Lane = 'enquiry' | 'quoted' | 'won' | 'followup'

export type Deal = {
  id: string
  customer: string
  subject: string
  product: string
  saleType: 'Supply' | 'Installation'
  value: number
  lane: Lane
  salesperson: string
  quote: string
  sale: string
  consent: boolean
}

export type Salesperson = {
  id: string
  name: string
  /** Won before the deals on the board, so the board's own wins add to a real total. */
  baseWon: number
  baseCount: number
}

export const tenant = { label: 'Tenant', value: 'Fieldstone Supply' }

export const lanes: Array<{ id: Lane; label: string; hint: string }> = [
  { id: 'enquiry', label: 'Enquiry', hint: 'From the shared mailbox' },
  { id: 'quoted', label: 'Quoted', hint: 'Quote sent' },
  { id: 'won', label: 'Won', hint: 'Sale matched to quote' },
  { id: 'followup', label: 'Follow-up', hint: 'Workflow running' },
]

export const salespeople: Salesperson[] = [
  { id: 's-tara', name: 'Tara K', baseWon: 51900, baseCount: 3 },
  { id: 's-ellis', name: 'Ellis R', baseWon: 14400, baseCount: 3 },
  { id: 's-noor', name: 'Noor A', baseWon: 6100, baseCount: 3 },
  { id: 's-devon', name: 'Devon L', baseWon: 0, baseCount: 0 },
]

export const initialDeals: Deal[] = [
  {
    id: 'd-northgate',
    customer: 'Northgate Logistics',
    subject: 'Mezzanine floor enquiry',
    product: 'Mezzanine',
    saleType: 'Installation',
    value: 8520,
    lane: 'enquiry',
    salesperson: 's-noor',
    quote: '128742',
    sale: '8420',
    consent: true,
  },
  {
    id: 'd-kestrel',
    customer: 'Kestrel Print',
    subject: 'Shelving enquiry',
    product: 'Shelving',
    saleType: 'Supply',
    value: 1260,
    lane: 'enquiry',
    salesperson: 's-tara',
    quote: '128744',
    sale: '8421',
    consent: true,
  },
  {
    id: 'd-brightline',
    customer: 'Brightline Fabrication',
    subject: 'Workbench fit-out',
    product: 'Workbenches',
    saleType: 'Supply',
    value: 1824,
    lane: 'quoted',
    salesperson: 's-ellis',
    quote: '128250',
    sale: '8412',
    consent: true,
  },
  {
    id: 'd-aldwych',
    customer: 'Aldwych Joinery',
    subject: 'Bench and shelving',
    product: 'Shelving',
    saleType: 'Supply',
    value: 2640,
    lane: 'quoted',
    salesperson: 's-noor',
    quote: '128301',
    sale: '8418',
    consent: false,
  },
  {
    id: 'd-harlow',
    customer: 'Harlow Storage Ltd',
    subject: 'Longspan racking',
    product: 'Racking',
    saleType: 'Supply',
    value: 2290,
    lane: 'won',
    salesperson: 's-tara',
    quote: '128713',
    sale: '8405',
    consent: true,
  },
  {
    id: 'd-pennine',
    customer: 'Pennine Tools',
    subject: 'Shelving, repeat order',
    product: 'Shelving',
    saleType: 'Supply',
    value: 1350,
    lane: 'followup',
    salesperson: 's-ellis',
    quote: '126901',
    sale: '8409',
    consent: true,
  },
]

export const workflow = [
  { day: 0, name: 'Thank-you email', how: 'Automatic' },
  { day: 14, name: 'Check-in call', how: 'Manual' },
  { day: 60, name: 'Repeat-order offer', how: 'Automatic' },
] as const

export const campaign = {
  name: 'Q4 repeat business',
  products: ['Racking', 'Shelving', 'Workbenches'],
  min: 1000,
  max: 3000,
}

export const seedLog = [
  { at: '14:02', text: 'mailbox.sync · 2 enquiries imported' },
  { at: '13:48', text: 'campaign.enrolled · Pennine Tools' },
]
