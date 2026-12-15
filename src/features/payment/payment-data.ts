export type CurrencyCode = 'USD' | 'EUR' | 'GBP'

export const CURRENCY_BALANCES: {
  code: CurrencyCode
  label: string
  symbol: string
  balance: number
  ibanLast4: string
  change: string
}[] = [
  {
    code: 'USD',
    label: 'US Dollar Vault',
    symbol: '$',
    balance: 142850.4,
    ibanLast4: '4829',
    change: '+$12,420 this month',
  },
  {
    code: 'EUR',
    label: 'Euro Treasury',
    symbol: '€',
    balance: 68410.15,
    ibanLast4: '9104',
    change: '+€4,890 this month',
  },
  {
    code: 'GBP',
    label: 'British Pound Account',
    symbol: '£',
    balance: 31920.8,
    ibanLast4: '3371',
    change: '+£1,120 this month',
  },
]

export const FX_RATES: Record<CurrencyCode, Record<CurrencyCode, number>> = {
  USD: { USD: 1, EUR: 0.923, GBP: 0.789 },
  EUR: { USD: 1.0834, EUR: 1, GBP: 0.8548 },
  GBP: { USD: 1.2674, EUR: 1.1699, GBP: 1 },
}

export type FxRangeKey = '7D' | '30D' | '90D'

export const FX_HISTORY: Record<FxRangeKey, { label: string; rate: number }[]> =
  {
    '7D': [
      { label: 'Mon', rate: 1.079 },
      { label: 'Tue', rate: 1.081 },
      { label: 'Wed', rate: 1.078 },
      { label: 'Thu', rate: 1.082 },
      { label: 'Fri', rate: 1.084 },
      { label: 'Sat', rate: 1.083 },
      { label: 'Sun', rate: 1.0834 },
    ],
    '30D': [
      { label: 'W1', rate: 1.072 },
      { label: 'W2', rate: 1.076 },
      { label: 'W3', rate: 1.081 },
      { label: 'W4', rate: 1.0834 },
    ],
    '90D': [
      { label: 'Oct', rate: 1.064 },
      { label: 'Nov', rate: 1.075 },
      { label: 'Dec', rate: 1.0834 },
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

export const INITIAL_TRANSACTIONS: PaymentTransaction[] = [
  {
    id: 'TXN-9012',
    counterparty: 'Stripe Payout Batch #408',
    reference: 'MERCH-DEC-14',
    category: 'latest',
    currency: 'USD',
    amount: 18420.5,
    direction: 'in',
    status: 'settled',
    date: '2026-12-14',
    method: 'ACH Clearing',
  },
  {
    id: 'TXN-9013',
    counterparty: 'Cloudflare Enterprise Hosting',
    reference: 'INV-CF-9921',
    category: 'latest',
    currency: 'USD',
    amount: 1450.0,
    direction: 'out',
    status: 'settled',
    date: '2026-12-13',
    method: 'Corporate Visa ••4242',
  },
  {
    id: 'TXN-9014',
    counterparty: 'Nordic Logistics GmbH',
    reference: 'FREIGHT-819',
    category: 'latest',
    currency: 'EUR',
    amount: 4280.0,
    direction: 'out',
    status: 'processing',
    date: '2026-12-13',
    method: 'SEPA Instant',
  },
  {
    id: 'TXN-9015',
    counterparty: 'Shopify Wholesale Settlement',
    reference: 'SHP-DEC-12',
    category: 'latest',
    currency: 'USD',
    amount: 9640.25,
    direction: 'in',
    status: 'settled',
    date: '2026-12-12',
    method: 'Wire Transfer',
  },
  {
    id: 'TXN-9016',
    counterparty: 'London Showroom Lease',
    reference: 'RENT-2026-12',
    category: 'latest',
    currency: 'GBP',
    amount: 3200.0,
    direction: 'out',
    status: 'failed',
    date: '2026-12-11',
    method: 'Faster Payments',
  },
  {
    id: 'TXN-9017',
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
    id: 'TXN-9018',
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
    id: 'TXN-9019',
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
    id: 'TXN-9020',
    counterparty: 'Stripe Japan Payout #112',
    reference: 'MERCH-DEC-08',
    category: 'latest',
    currency: 'USD',
    amount: 5140.8,
    direction: 'in',
    status: 'settled',
    date: '2026-12-08',
    method: 'ACH Clearing',
  },
  {
    id: 'TXN-9021',
    counterparty: 'Vercel Pro Workspace Billing',
    reference: 'INV-VC-3302',
    category: 'latest',
    currency: 'USD',
    amount: 420.0,
    direction: 'out',
    status: 'settled',
    date: '2026-12-04',
    method: 'Corporate Visa ••4242',
  },
  {
    id: 'TXN-9022',
    counterparty: 'PayPal Merchant Release',
    reference: 'PP-DEC-01',
    category: 'latest',
    currency: 'USD',
    amount: 3290.0,
    direction: 'in',
    status: 'settled',
    date: '2026-11-28',
    method: 'Wire Transfer',
  },
  {
    id: 'TXN-9023',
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
