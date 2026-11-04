// Fictional records for the Immonetz & Stäy illustration. None of this is client data.
// They are invented to agree with each other: every amount, reference and date on an
// invoice lines up with its bank transaction and with the reconciliation outcome.

export type StageId = 'ingest' | 'extract' | 'sync' | 'reconcile'

export type Stage = {
  id: StageId
  command: string
  summary: string
  detail: string
}

export const stages: Stage[] = [
  {
    id: 'ingest',
    command: 'invoice.ingest',
    summary: 'Email, upload or API',
    detail:
      'Invoices arrive per tenant by email, upload or API. Each file is hashed on arrival, so a PDF sent twice is stored once.',
  },
  {
    id: 'extract',
    command: 'ai.extract',
    summary: 'Fields with confidence',
    detail:
      'A model reads vendor, number, date and total. Every field keeps its own confidence, and anything under 0.90 goes to a person instead of the ledger.',
  },
  {
    id: 'sync',
    command: 'bank.sync',
    summary: 'Nightly, per account',
    detail:
      "Transactions are pulled from each property's bank account overnight and de-duplicated by the bank's booking ID, so a re-run never doubles a payment.",
  },
  {
    id: 'reconcile',
    command: 'reconcile',
    summary: 'Match, review, close',
    detail:
      'Payments are matched to invoices by amount, reference and date. Exact matches close themselves; near matches wait for review. Nothing is guessed.',
  },
]

export type MatchState = 'matched' | 'review' | 'unmatched'

export type Field = { label: string; value: string; confidence: number }

export type Invoice = {
  id: string
  file: string
  received: string
  source: 'Email' | 'Upload' | 'API'
  size: string
  /** First characters of the file's SHA-256, the key that makes a resend harmless. */
  hash: string
  duplicatesSkipped: number
  vendor: Field
  number: Field
  date: Field
  total: Field
  /** What the invoice bills for. The amounts add up to the total. */
  lines: Array<[description: string, amount: string]>
  transactionId: string | null
  state: MatchState
  /** Why reconciliation reached its state, as the checks it ran. */
  checks: Array<{ label: string; pass: boolean | null }>
}

export type Transaction = {
  id: string
  booked: string
  amount: string
  counterparty: string
  reference: string
  account: string
  invoiceId: string | null
}

const field = (label: string, value: string, confidence: number): Field => ({
  label,
  value,
  confidence,
})

export const invoices: Invoice[] = [
  {
    id: 'inv-1',
    file: 'elektro-mueller.pdf',
    received: '09:14',
    source: 'Email',
    size: '184 KB',
    hash: '9f2c41e07a',
    duplicatesSkipped: 0,
    vendor: field('Vendor', 'Elektro Müller AG', 0.99),
    number: field('Invoice', 'RE-45821', 0.99),
    date: field('Date', '12.08.2026', 0.97),
    total: field('Total', "CHF 1'240.50", 0.98),
    lines: [['Material Verteilung','980.00'],['Arbeit 4.5 h','260.50']],
    transactionId: 'tx-1',
    state: 'matched',
    checks: [
      { label: 'Amount equal', pass: true },
      { label: 'Reference contains RE-45821', pass: true },
      { label: 'Paid 1 day after invoice', pass: true },
    ],
  },
  {
    id: 'inv-2',
    file: 'reinigung-brunner.pdf',
    received: '08:47',
    source: 'API',
    size: '96 KB',
    hash: '41b7d0c3e8',
    duplicatesSkipped: 0,
    vendor: field('Vendor', 'Reinigung Brunner GmbH', 0.98),
    number: field('Invoice', 'RB-77105', 0.96),
    date: field('Date', '11.08.2026', 0.98),
    total: field('Total', 'CHF 320.00', 0.99),
    lines: [['Unterhaltsreinigung','280.00'],['Reinigungsmittel','40.00']],
    transactionId: 'tx-2',
    state: 'matched',
    checks: [
      { label: 'Amount equal', pass: true },
      { label: 'Reference contains 77105', pass: true },
      { label: 'Paid same day', pass: true },
    ],
  },
  {
    id: 'inv-3',
    file: 'hauswartung-staey.pdf',
    received: 'Aug 12',
    source: 'Email',
    size: '212 KB',
    hash: 'c03e9a6b15',
    duplicatesSkipped: 1,
    vendor: field('Vendor', 'Hauswartung Stäy', 0.97),
    number: field('Invoice', 'HW-2026-031', 0.93),
    date: field('Date', '10.08.2026', 0.96),
    total: field('Total', "CHF 2'450.00", 0.99),
    lines: [['Hauswartung August',"2'100.00"],['Winterdienst-Pauschale','350.00']],
    transactionId: 'tx-3',
    state: 'review',
    checks: [
      { label: 'Amount equal', pass: true },
      { label: 'Reference names no invoice', pass: false },
      { label: 'Score 0.72, below 0.90 to close', pass: null },
    ],
  },
  {
    id: 'inv-4',
    file: 'gartenbau-fischer.pdf',
    received: 'Aug 11',
    source: 'Upload',
    size: '138 KB',
    hash: '7ad5f21c90',
    duplicatesSkipped: 0,
    vendor: field('Vendor', 'Gartenbau Fischer', 0.98),
    number: field('Invoice', 'GF-1129', 0.97),
    date: field('Date', '09.08.2026', 0.95),
    total: field('Total', 'CHF 612.40', 0.97),
    lines: [['Rasen- und Heckenpflege','480.00'],['Grünabfuhr','132.40']],
    transactionId: 'tx-4',
    state: 'review',
    checks: [
      { label: 'Reference contains GF-1129', pass: true },
      { label: 'Paid CHF 600.15, 2.0% less', pass: false },
      { label: 'Within early-payment discount', pass: null },
    ],
  },
  {
    id: 'inv-5',
    file: 'alpina-versicherung.pdf',
    received: 'Aug 11',
    source: 'Email',
    size: '402 KB',
    hash: 'e81b6c47d2',
    duplicatesSkipped: 0,
    vendor: field('Vendor', 'Alpina Versicherung AG', 0.97),
    number: field('Policy', 'POL-88213', 0.94),
    date: field('Date', '05.08.2026', 0.81),
    total: field('Total', "CHF 1'865.00", 0.96),
    lines: [['Gebäudeversicherung',"1'700.00"],['Policengebühr','165.00']],
    transactionId: null,
    state: 'unmatched',
    checks: [
      { label: 'No payment found in 30 days', pass: false },
      { label: 'Due 04.09.2026, not yet late', pass: null },
    ],
  },
]

export const transactions: Transaction[] = [
  {
    id: 'tx-1',
    booked: '13.08.2026',
    amount: "−1'240.50",
    counterparty: 'Elektro Müller AG',
    reference: 'RE-45821 Elektro Mueller',
    account: 'CH93 •••• 4021',
    invoiceId: 'inv-1',
  },
  {
    id: 'tx-2',
    booked: '11.08.2026',
    amount: '−320.00',
    counterparty: 'Reinigung Brunner GmbH',
    reference: 'Rechnung 77105',
    account: 'CH93 •••• 4021',
    invoiceId: 'inv-2',
  },
  {
    id: 'tx-3',
    booked: '10.08.2026',
    amount: "−2'450.00",
    counterparty: 'Hauswartung Stäy',
    reference: 'Hauswartung August',
    account: 'CH93 •••• 4021',
    invoiceId: 'inv-3',
  },
  {
    id: 'tx-4',
    booked: '10.08.2026',
    amount: '−600.15',
    counterparty: 'Gartenbau Fischer',
    reference: 'GF-1129 abzgl. 2% Skonto',
    account: 'CH93 •••• 4021',
    invoiceId: 'inv-4',
  },
  {
    id: 'tx-5',
    booked: '09.08.2026',
    amount: "+2'150.00",
    counterparty: 'L. Keller',
    reference: 'Miete Wohnung 2.1',
    account: 'CH93 •••• 4021',
    invoiceId: null,
  },
]

export const stateCopy: Record<MatchState, { label: string; meaning: string }> = {
  matched: {
    label: 'Matched',
    meaning: 'Amount and reference agree with one payment. Closed without anyone touching it.',
  },
  review: {
    label: 'Needs review',
    meaning: 'A likely payment exists, but one check failed. A person confirms or rejects it.',
  },
  unmatched: {
    label: 'Unmatched',
    meaning: 'No candidate payment yet. It stays open and is checked again after each sync.',
  },
}

/** Confidence below this is flagged rather than written to the ledger. */
export const CONFIDENCE_FLOOR = 0.9
