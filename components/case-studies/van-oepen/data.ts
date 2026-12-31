// Fictional records for the van Oepen illustration. None of this is client data. The
// calculation follows the real system's rules: each side is the price times its net rate,
// shares split it to the cent, and a discount comes off that payer's gross amount.

export const VAT_PERCENT = 19

export type Step = 'ready' | 'approved' | 'invoiced' | 'sent'

export type Sale = {
  id: string
  address: string
  city: string
  notary: string
  /** Null while the realised price is missing in the CRM. */
  priceCents: number | null
  buyers: string[]
  seller: string
  ratePercent: number
}

export type Terms = {
  buyerPays: boolean
  sellerPays: boolean
  /** The first buyer's share when two buy together. */
  firstShare: 50 | 60
  discount: boolean
  step: Step
}

export const DISCOUNT_CENTS = 500_00
export const DISCOUNT_REASON = 'Repeat customer'

export const sales: Sale[] = [
  {
    id: 'sale-1',
    address: 'Kirschbaumweg 4',
    city: 'Two buyers',
    notary: '18.12.2026',
    priceCents: 500_000_00,
    buyers: ['Mara Lenz', 'Tim Lenz'],
    seller: 'Jonas Reuter',
    ratePercent: 3,
  },
  {
    id: 'sale-2',
    address: 'Am Mühlenteich 12',
    city: 'One buyer',
    notary: '11.12.2026',
    priceCents: 320_000_00,
    buyers: ['Frida Sommer'],
    seller: 'Paul Kühn',
    ratePercent: 3,
  },
  {
    id: 'sale-3',
    address: 'Rosenstraße 27',
    city: 'Price missing',
    notary: '21.12.2026',
    priceCents: null,
    buyers: ['Lea Winter'],
    seller: 'Emil Haas',
    ratePercent: 3,
  },
  {
    id: 'sale-4',
    address: 'Lindenstieg 9',
    city: 'One buyer',
    notary: '09.12.2026',
    priceCents: 275_000_00,
    buyers: ['Nils Petersen'],
    seller: 'Greta Falk',
    ratePercent: 3,
  },
  {
    id: 'sale-5',
    address: 'Hafenring 3',
    city: 'Two buyers',
    notary: '04.12.2026',
    priceCents: 410_000_00,
    buyers: ['Ida Brook', 'Oskar Brook'],
    seller: 'Theo Arndt',
    ratePercent: 3,
  },
  {
    id: 'sale-6',
    address: 'Wiesengrund 15',
    city: 'One buyer',
    notary: '02.12.2026',
    priceCents: 189_000_00,
    buyers: ['Clara Hinz'],
    seller: 'Anton Weiss',
    ratePercent: 3,
  },
]

export const initialTerms: Record<string, Terms> = {
  'sale-1': { buyerPays: true, sellerPays: true, firstShare: 60, discount: true, step: 'ready' },
  'sale-2': { buyerPays: true, sellerPays: true, firstShare: 50, discount: false, step: 'sent' },
  'sale-3': { buyerPays: true, sellerPays: true, firstShare: 50, discount: false, step: 'ready' },
  'sale-4': { buyerPays: true, sellerPays: true, firstShare: 50, discount: false, step: 'approved' },
  'sale-5': { buyerPays: true, sellerPays: true, firstShare: 50, discount: false, step: 'invoiced' },
  'sale-6': { buyerPays: true, sellerPays: true, firstShare: 50, discount: false, step: 'sent' },
}

export type Invoice = {
  payer: string
  side: 'Buyer' | 'Seller'
  netCents: number
  vatCents: number
  grossCents: number
  discountCents: number
}

export function invoicesFor(sale: Sale, terms: Terms): Invoice[] {
  if (sale.priceCents === null) return []
  const sideNet = Math.round((sale.priceCents * sale.ratePercent) / 100)

  const invoice = (payer: string, side: Invoice['side'], net: number, discountCents = 0): Invoice => {
    const grossCents = Math.round((net * (100 + VAT_PERCENT)) / 100) - discountCents
    const netCents = Math.round((grossCents * 100) / (100 + VAT_PERCENT))
    return { payer, side, netCents, vatCents: grossCents - netCents, grossCents, discountCents }
  }

  const firstNet = sale.buyers.length > 1 ? Math.round((sideNet * terms.firstShare) / 100) : sideNet
  const discount = terms.discount ? DISCOUNT_CENTS : 0
  const buyers = terms.buyerPays
    ? sale.buyers.map((name, index) =>
        invoice(name, 'Buyer', index === 0 ? firstNet : sideNet - firstNet, index === 0 ? discount : 0),
      )
    : []
  const seller = terms.sellerPays ? [invoice(sale.seller, 'Seller', sideNet)] : []
  return [...buyers, ...seller]
}

const euros = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })
export const money = (cents: number) => euros.format(cents / 100)
