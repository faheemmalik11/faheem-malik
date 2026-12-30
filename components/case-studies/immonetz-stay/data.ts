// Fictional records for the Immonetz & Stäy illustration. None of this is client data.
// They are invented to agree with each other: net plus VAT equals gross on every invoice,
// and each amount, reference and date lines up with its bank transaction and match state.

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
    summary: 'Email, Drive, upload, scan',
    detail:
      'Invoices arrive by email, Google Drive, upload or scanned post. A resent copy with the same supplier and invoice number is caught before it becomes a second invoice.',
  },
  {
    id: 'extract',
    command: 'ai.extract',
    summary: 'Read, checked, approved',
    detail:
      'AI reads the supplier, number, date and amounts. Accounting checks run on the result, uncertain fields are flagged, and the invoice passes its approval chain before it can be paid.',
  },
  {
    id: 'sync',
    command: 'bank.sync',
    summary: 'Hourly, per account',
    detail:
      'Transactions sync every hour from each connected account. Each one carries a fingerprint, so a repeated sync never stores a payment twice.',
  },
  {
    id: 'reconcile',
    command: 'reconcile',
    summary: 'Score, confirm, allocate',
    detail:
      'Payments are scored against open invoices on amount, reference, IBAN and payee. A person confirms every match, and partial or split payments are allocated by hand.',
  },
]

export type MatchState = 'confirmed' | 'suggested' | 'allocated' | 'open'

export type Field = { label: string; value: string; flagged?: boolean }

export type Check = { label: string; pass: boolean | null }

export type Invoice = {
  id: string
  file: string
  received: string
  source: 'Email' | 'Drive' | 'Upload' | 'Scan'
  /** Earlier copies with the same supplier and invoice number that were not imported again. */
  duplicatesSkipped: number
  supplier: Field
  number: Field
  date: Field
  total: Field
  /** Net lines plus the VAT line. The amounts add up to the gross total. */
  lines: Array<[description: string, amount: string]>
  /** Accounting checks run on the extracted data. */
  validation: Check[]
  approval: Check[]
  transactionId: string | null
  state: MatchState
  /** Why reconciliation reached its state. */
  checks: Check[]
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

const field = (label: string, value: string, flagged = false): Field => ({ label, value, flagged })

const passed = (vatRate = 'VAT rate valid'): Check[] => [
  { label: 'Net + VAT = gross', pass: true },
  { label: vatRate, pass: true },
  { label: 'Supplier IBAN valid', pass: true },
  { label: 'Date not in the future', pass: true },
]

const approved: Check[] = [
  { label: 'Approved by assistant', pass: true },
  { label: 'Final approval by supervisor', pass: true },
]

export const invoices: Invoice[] = [
  {
    id: 'inv-1',
    file: 'elektro-mueller.pdf',
    received: '12.08.2026',
    source: 'Email',
    duplicatesSkipped: 0,
    supplier: field('Supplier', 'Elektro Müller GmbH'),
    number: field('Invoice', 'RE-45821'),
    date: field('Date', '12.08.2026'),
    total: field('Gross', '1.476,20 €'),
    lines: [['Material Verteilung', '980,00'], ['Arbeit 4,5 h', '260,50'], ['USt. 19 %', '235,70']],
    validation: passed(),
    approval: approved,
    transactionId: 'tx-1',
    state: 'confirmed',
    checks: [
      { label: 'Amount equal', pass: true },
      { label: 'Reference contains RE-45821', pass: true },
      { label: 'IBAN matches supplier', pass: true },
      { label: 'Confirmed by J. Hoffmann', pass: true },
    ],
  },
  {
    id: 'inv-2',
    file: 'reinigung-brunner.pdf',
    received: '11.08.2026',
    source: 'Drive',
    duplicatesSkipped: 0,
    supplier: field('Supplier', 'Reinigung Brunner GmbH'),
    number: field('Invoice', 'RB-77105'),
    date: field('Date', '11.08.2026'),
    total: field('Gross', '380,80 €'),
    lines: [['Unterhaltsreinigung', '280,00'], ['Reinigungsmittel', '40,00'], ['USt. 19 %', '60,80']],
    validation: passed(),
    approval: approved,
    transactionId: 'tx-2',
    state: 'suggested',
    checks: [
      { label: 'Amount equal', pass: true },
      { label: 'Reference contains 77105', pass: true },
      { label: 'IBAN matches supplier', pass: true },
      { label: 'Waiting for confirmation', pass: null },
    ],
  },
  {
    id: 'inv-3',
    file: 'hausmeister-weber.pdf',
    received: '10.08.2026',
    source: 'Email',
    duplicatesSkipped: 1,
    supplier: field('Supplier', 'Hausmeisterdienst Weber'),
    number: field('Invoice', 'HW-2026-031'),
    date: field('Date', '10.08.2026'),
    total: field('Gross', '2.915,50 €'),
    lines: [['Hausmeisterdienst August', '2.100,00'], ['Winterdienst-Pauschale', '350,00'], ['USt. 19 %', '465,50']],
    validation: passed(),
    approval: approved,
    transactionId: 'tx-3',
    state: 'suggested',
    checks: [
      { label: 'Amount equal', pass: true },
      { label: 'Reference names no invoice', pass: false },
      { label: 'IBAN matches supplier', pass: true },
      { label: 'Needs a closer look before confirming', pass: null },
    ],
  },
  {
    id: 'inv-4',
    file: 'gartenbau-fischer.pdf',
    received: '09.08.2026',
    source: 'Upload',
    duplicatesSkipped: 0,
    supplier: field('Supplier', 'Gartenbau Fischer'),
    number: field('Invoice', 'GF-1129'),
    date: field('Date', '09.08.2026'),
    total: field('Gross', '728,76 €'),
    lines: [['Rasen- und Heckenpflege', '480,00'], ['Grünabfuhr', '132,40'], ['USt. 19 %', '116,36']],
    validation: passed(),
    approval: approved,
    transactionId: 'tx-4',
    state: 'allocated',
    checks: [
      { label: 'Paid 714,18 €, 2 % early-payment discount', pass: false },
      { label: 'Allocated by hand to GF-1129', pass: true },
      { label: 'Shortfall within tolerance, marked paid', pass: true },
    ],
  },
  {
    id: 'inv-5',
    file: 'aufzug-nord-scan.pdf',
    received: '08.08.2026',
    source: 'Scan',
    duplicatesSkipped: 0,
    supplier: field('Supplier', 'Aufzug Service Nord GmbH'),
    number: field('Invoice', 'AS-88213'),
    date: field('Date', '05.08.2026', true),
    total: field('Gross', '2.219,35 €'),
    lines: [['Wartung Aufzug Q3', '1.700,00'], ['Anfahrt', '165,00'], ['USt. 19 %', '354,35']],
    validation: passed(),
    approval: [
      { label: 'Approved by assistant', pass: true },
      { label: 'Final approval by supervisor', pass: null },
    ],
    transactionId: null,
    state: 'open',
    checks: [
      { label: 'No payment yet', pass: null },
      { label: 'Payment waits for final approval', pass: null },
    ],
  },
]

export const transactions: Transaction[] = [
  {
    id: 'tx-1',
    booked: '13.08.2026',
    amount: '−1.476,20',
    counterparty: 'Elektro Müller GmbH',
    reference: 'RE-45821 Elektro Mueller',
    account: 'DE89 •••• 4021',
    invoiceId: 'inv-1',
  },
  {
    id: 'tx-2',
    booked: '12.08.2026',
    amount: '−380,80',
    counterparty: 'Reinigung Brunner GmbH',
    reference: 'Rechnung 77105',
    account: 'DE89 •••• 4021',
    invoiceId: 'inv-2',
  },
  {
    id: 'tx-3',
    booked: '11.08.2026',
    amount: '−2.915,50',
    counterparty: 'Hausmeisterdienst Weber',
    reference: 'Hausmeister August',
    account: 'DE89 •••• 4021',
    invoiceId: 'inv-3',
  },
  {
    id: 'tx-4',
    booked: '11.08.2026',
    amount: '−714,18',
    counterparty: 'Gartenbau Fischer',
    reference: 'GF-1129 abzgl. 2% Skonto',
    account: 'DE89 •••• 4021',
    invoiceId: 'inv-4',
  },
  {
    id: 'tx-5',
    booked: '10.08.2026',
    amount: '+2.150,00',
    counterparty: 'L. Keller',
    reference: 'Miete Wohnung 2.1',
    account: 'DE89 •••• 4021',
    invoiceId: null,
  },
]

export const stateCopy: Record<MatchState, { label: string; meaning: string }> = {
  confirmed: {
    label: 'Confirmed',
    meaning: 'Someone with payment rights confirmed the match, so the invoice is marked paid.',
  },
  suggested: {
    label: 'Suggested',
    meaning: 'A likely payment was found. It waits for someone with payment rights to confirm or decline it.',
  },
  allocated: {
    label: 'Allocated',
    meaning: 'The amounts differ, so nothing was suggested. Finance allocated the payment by hand.',
  },
  open: {
    label: 'Open',
    meaning: 'No payment yet. It stays open and is checked again after each sync.',
  },
}
