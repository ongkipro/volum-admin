import { format, isValid, parseISO } from 'date-fns'

export type CurrencyCode = 'USD' | 'EUR' | 'GBP'

export const CURRENCY_BALANCES: {
  code: CurrencyCode
  label: string
  shortLabel: string
  symbol: string
  flag: string
  balance: number
  ibanLast4: string
  statusNote: string
}[] = [
  {
    code: 'USD',
    label: 'US Dollar Vault',
    shortLabel: 'US Dollar',
    symbol: '$',
    flag: '🇺🇸',
    balance: 142850.4,
    ibanLast4: '4829',
    statusNote: 'Available to withdraw',
  },
  {
    code: 'EUR',
    label: 'Euro Treasury',
    shortLabel: 'Euro',
    symbol: '€',
    flag: '🇪🇺',
    balance: 68410.15,
    ibanLast4: '9104',
    statusNote: 'Available to withdraw',
  },
  {
    code: 'GBP',
    label: 'British Pound Account',
    shortLabel: 'British Pound',
    symbol: '£',
    flag: '🇬🇧',
    balance: 31920.8,
    ibanLast4: '3371',
    statusNote: 'Available to withdraw',
  },
]

export const FX_RATES: Record<CurrencyCode, Record<CurrencyCode, number>> = {
  USD: { USD: 1, EUR: 0.923, GBP: 0.789 },
  EUR: { USD: 1.0834, EUR: 1, GBP: 0.8548 },
  GBP: { USD: 1.2674, EUR: 1.1699, GBP: 1 },
}

export type FxRangeKey = '7D' | '30D' | '90D'

export const FX_RANGE_DELTAS: Record<
  FxRangeKey,
  { delta: string; positive: boolean }
> = {
  '7D': { delta: '+0.42%', positive: true },
  '30D': { delta: '-1.28%', positive: false },
  '90D': { delta: '+1.82%', positive: true },
}

export const FX_HISTORY: Record<FxRangeKey, { label: string; rate: number }[]> =
  {
    '7D': [
      { label: 'Mon', rate: 1.079 },
      { label: 'Tue', rate: 1.0812 },
      { label: 'Wed', rate: 1.0785 },
      { label: 'Thu', rate: 1.082 },
      { label: 'Fri', rate: 1.0842 },
      { label: 'Sat', rate: 1.083 },
      { label: 'Sun', rate: 1.0834 },
    ],
    '30D': [
      { label: 'Nov 18', rate: 1.0942 },
      { label: 'Nov 24', rate: 1.0896 },
      { label: 'Nov 29', rate: 1.0915 },
      { label: 'Dec 4', rate: 1.0858 },
      { label: 'Dec 10', rate: 1.0819 },
      { label: 'Dec 15', rate: 1.0834 },
    ],
    '90D': [
      { label: 'Sep 20', rate: 1.064 },
      { label: 'Oct 5', rate: 1.0695 },
      { label: 'Oct 20', rate: 1.0738 },
      { label: 'Nov 5', rate: 1.0784 },
      { label: 'Nov 25', rate: 1.0812 },
      { label: 'Dec 15', rate: 1.0834 },
    ],
  }

export type PaymentTransaction = {
  id: string
  counterparty: string
  reference: string
  category: 'latest' | 'upcoming'
  currency: CurrencyCode
  amount: number
  direction: 'in' | 'out'
  status: 'settled' | 'processing' | 'scheduled' | 'failed'
  date: string
  method: string
}

export function formatPaymentDate(isoDate: string): string {
  const parsed = parseISO(isoDate)
  return isValid(parsed) ? format(parsed, 'MMM d, yyyy') : isoDate
}

export const INITIAL_TRANSACTIONS: PaymentTransaction[] = [
  {
    id: 'TXN-9012',
    counterparty: 'Withdrawal to JP Morgan Chase (1133)',
    reference: 'ACH-OUT-1133',
    category: 'latest',
    currency: 'USD',
    amount: 3420.0,
    direction: 'out',
    status: 'settled',
    date: '2026-12-15',
    method: 'ACH Transfer',
  },
  {
    id: 'TXN-9013',
    counterparty: 'Payment from Stripe',
    reference: 'STRP-DEC-408',
    category: 'latest',
    currency: 'USD',
    amount: 2345.75,
    direction: 'in',
    status: 'settled',
    date: '2026-12-14',
    method: 'ACH Clearing',
  },
  {
    id: 'TXN-9014',
    counterparty: 'Withdrawal to JP Morgan Chase (0440)',
    reference: 'WIRE-OUT-0440',
    category: 'latest',
    currency: 'USD',
    amount: 1275.79,
    direction: 'out',
    status: 'settled',
    date: '2026-12-13',
    method: 'Domestic Wire',
  },
  {
    id: 'TXN-9015',
    counterparty: 'Withdrawal to Citibank (2290)',
    reference: 'SEPA-2290',
    category: 'latest',
    currency: 'EUR',
    amount: 202.99,
    direction: 'out',
    status: 'failed',
    date: '2026-12-12',
    method: 'SEPA Instant',
  },
  {
    id: 'TXN-9016',
    counterparty: 'Withdrawal to Bank of America (3311)',
    reference: 'BOA-3311',
    category: 'latest',
    currency: 'USD',
    amount: 1272.3,
    direction: 'out',
    status: 'processing',
    date: '2026-12-11',
    method: 'ACH Transfer',
  },
  {
    id: 'TXN-9017',
    counterparty: 'Payment from Paddle',
    reference: 'PDL-DEC-12',
    category: 'latest',
    currency: 'USD',
    amount: 5651.56,
    direction: 'in',
    status: 'settled',
    date: '2026-12-10',
    method: 'Wire Transfer',
  },
  {
    id: 'TXN-9018',
    counterparty: 'Withdrawal to HSBC (5522)',
    reference: 'HSBC-5522',
    category: 'latest',
    currency: 'GBP',
    amount: 1679.35,
    direction: 'out',
    status: 'settled',
    date: '2026-12-09',
    method: 'Faster Payments',
  },
  {
    id: 'TXN-9019',
    counterparty: 'Payment from Shopify Payouts',
    reference: 'SHP-DEC-08',
    category: 'latest',
    currency: 'USD',
    amount: 1820.4,
    direction: 'in',
    status: 'settled',
    date: '2026-12-08',
    method: 'ACH Clearing',
  },
  {
    id: 'TXN-9020',
    counterparty: 'Payment from Lemon Squeezy',
    reference: 'LMN-DEC-06',
    category: 'latest',
    currency: 'USD',
    amount: 1145.9,
    direction: 'in',
    status: 'processing',
    date: '2026-12-06',
    method: 'ACH Clearing',
  },
  {
    id: 'TXN-9021',
    counterparty: 'Cloudflare Enterprise Hosting',
    reference: 'INV-CF-9921',
    category: 'latest',
    currency: 'USD',
    amount: 1450.0,
    direction: 'out',
    status: 'settled',
    date: '2026-12-04',
    method: 'Corporate Visa ••4242',
  },
  {
    id: 'TXN-9022',
    counterparty: 'Payment from Wise Business',
    reference: 'WSE-DEC-02',
    category: 'latest',
    currency: 'EUR',
    amount: 3290.0,
    direction: 'in',
    status: 'settled',
    date: '2026-12-02',
    method: 'SEPA Clearing',
  },
  {
    id: 'TXN-9023',
    counterparty: 'Vercel Pro Workspace Billing',
    reference: 'INV-VC-3302',
    category: 'latest',
    currency: 'USD',
    amount: 420.0,
    direction: 'out',
    status: 'settled',
    date: '2026-11-28',
    method: 'Corporate Visa ••4242',
  },
  {
    id: 'TXN-9024',
    counterparty: 'December Team Payroll Run',
    reference: 'PAY-2026-12B',
    category: 'upcoming',
    currency: 'USD',
    amount: 24500.0,
    direction: 'out',
    status: 'scheduled',
    date: '2026-12-20',
    method: 'Batch ACH',
  },
  {
    id: 'TXN-9025',
    counterparty: 'EU Marketplace Escrow Release',
    reference: 'MKT-EU-1218',
    category: 'upcoming',
    currency: 'EUR',
    amount: 11200.0,
    direction: 'in',
    status: 'scheduled',
    date: '2026-12-18',
    method: 'SEPA Clearing',
  },
  {
    id: 'TXN-9026',
    counterparty: 'Supplier PO #771 Deposit',
    reference: 'PO-771-A',
    category: 'upcoming',
    currency: 'USD',
    amount: 6850.0,
    direction: 'out',
    status: 'scheduled',
    date: '2026-12-19',
    method: 'SWIFT Wire',
  },
  {
    id: 'TXN-9027',
    counterparty: 'Holiday Carrier Settlement',
    reference: 'LOG-2026-12D',
    category: 'upcoming',
    currency: 'EUR',
    amount: 4920.0,
    direction: 'out',
    status: 'scheduled',
    date: '2026-12-22',
    method: 'SEPA Instant',
  },
]
