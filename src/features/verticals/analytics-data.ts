export const WEB_TRAFFIC_SERIES = [
  { day: 'Mon', sessions: 14200, conversions: 412 },
  { day: 'Tue', sessions: 16800, conversions: 498 },
  { day: 'Wed', sessions: 15900, conversions: 465 },
  { day: 'Thu', sessions: 18400, conversions: 562 },
  { day: 'Fri', sessions: 21200, conversions: 641 },
  { day: 'Sat', sessions: 17400, conversions: 518 },
  { day: 'Sun', sessions: 15100, conversions: 446 },
]

export const WEB_ACQUISITION = [
  { name: 'Organic Search', value: 48200, fill: 'var(--chart-1)' },
  { name: 'Direct', value: 29400, fill: 'var(--chart-2)' },
  { name: 'Referral', value: 18600, fill: 'var(--chart-3)' },
  { name: 'Paid Social', value: 12900, fill: 'var(--chart-4)' },
]

export const WEB_TOP_PAGES = [
  { path: '/products/studio-anc', views: 42180, bounce: '31.4%', conv: '4.8%' },
  { path: '/pricing', views: 28940, bounce: '36.2%', conv: '6.1%' },
  { path: '/docs/api-keys', views: 19420, bounce: '28.0%', conv: '3.2%' },
  {
    path: '/blog/workspace-setup',
    views: 15810,
    bounce: '41.5%',
    conv: '2.7%',
  },
]

export const WEB_COUNTRIES = [
  { label: 'United States', valueLabel: '44,820', percent: 100 },
  { label: 'Indonesia', valueLabel: '24,190', percent: 54 },
  { label: 'Germany', valueLabel: '16,420', percent: 37 },
  { label: 'Singapore', valueLabel: '12,840', percent: 29 },
]

export const AI_USAGE_SERIES = [
  { day: 'Mon', tokensM: 12.4, cost: 148 },
  { day: 'Tue', tokensM: 16.2, cost: 194 },
  { day: 'Wed', tokensM: 14.9, cost: 178 },
  { day: 'Thu', tokensM: 19.8, cost: 237 },
  { day: 'Fri', tokensM: 22.1, cost: 265 },
  { day: 'Sat', tokensM: 13.5, cost: 162 },
  { day: 'Sun', tokensM: 15.2, cost: 182 },
]

export const AI_MODELS = [
  { name: 'Gemini Pro', share: 42, fill: 'var(--chart-1)' },
  { name: 'Claude Sonnet', share: 31, fill: 'var(--chart-2)' },
  { name: 'GPT-5 Mini', share: 19, fill: 'var(--chart-3)' },
  { name: 'Llama Local', share: 8, fill: 'var(--chart-4)' },
]

export const AI_MEMBER_USAGE = [
  {
    member: 'Nadia Kusuma',
    team: 'Growth',
    tokens: '28.4M',
    cost: '$340.80',
    calls: 14200,
  },
  {
    member: 'Jonas Park',
    team: 'Platform',
    tokens: '34.1M',
    cost: '$409.20',
    calls: 18940,
  },
  {
    member: 'Toby Belhome',
    team: 'Design Eng',
    tokens: '19.6M',
    cost: '$235.20',
    calls: 9810,
  },
  {
    member: 'Sofia Almeida',
    team: 'QA Ops',
    tokens: '15.2M',
    cost: '$182.40',
    calls: 7420,
  },
]

export const STORAGE_QUOTA = [
  { name: 'Video & Media', gb: 412, fill: 'var(--chart-1)' },
  { name: 'Design Assets', gb: 238, fill: 'var(--chart-2)' },
  { name: 'Backups', gb: 164, fill: 'var(--chart-3)' },
  { name: 'Documents', gb: 86, fill: 'var(--chart-4)' },
]

export const STORAGE_TRANSFERS = [
  { month: 'Jul', uploadGb: 110, downloadGb: 240 },
  { month: 'Aug', uploadGb: 138, downloadGb: 295 },
  { month: 'Sep', uploadGb: 124, downloadGb: 280 },
  { month: 'Oct', uploadGb: 162, downloadGb: 342 },
  { month: 'Nov', uploadGb: 179, downloadGb: 390 },
  { month: 'Dec', uploadGb: 194, downloadGb: 415 },
]

export const INITIAL_RECENT_FILES = [
  {
    name: 'q4-board-deck.pdf',
    type: 'Document',
    size: '14.2 MB',
    modified: '2026-12-14',
  },
  {
    name: 'checkout-motion-spec.mp4',
    type: 'Video',
    size: '184.0 MB',
    modified: '2026-12-14',
  },
  {
    name: 'volum-tokens-backup.tar.gz',
    type: 'Archive',
    size: '42.8 MB',
    modified: '2026-12-13',
  },
  {
    name: 'hero-product-renders.zip',
    type: 'Design',
    size: '96.4 MB',
    modified: '2026-12-12',
  },
]

export const CRYPTO_SERIES: Record<
  '24H' | '7D' | '1M' | '1Y',
  { label: string; value: number }[]
> = {
  '24H': [
    { label: '00:00', value: 182400 },
    { label: '06:00', value: 184100 },
    { label: '12:00', value: 186900 },
    { label: '18:00', value: 185400 },
    { label: 'Now', value: 189240 },
  ],
  '7D': [
    { label: 'Mon', value: 174000 },
    { label: 'Wed', value: 179500 },
    { label: 'Fri', value: 184200 },
    { label: 'Sun', value: 189240 },
  ],
  '1M': [
    { label: 'W1', value: 161000 },
    { label: 'W2', value: 169400 },
    { label: 'W3', value: 178900 },
    { label: 'W4', value: 189240 },
  ],
  '1Y': [
    { label: 'Q1', value: 112000 },
    { label: 'Q2', value: 138000 },
    { label: 'Q3', value: 159000 },
    { label: 'Q4', value: 189240 },
  ],
}

export const CRYPTO_COINS = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 96400,
    holding: 1.15,
    change: '+4.2%',
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    price: 3480,
    holding: 14.2,
    change: '+2.9%',
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    price: 188,
    holding: 110.0,
    change: '+6.1%',
  },
  { symbol: 'USDC', name: 'USD Coin', price: 1, holding: 8280, change: '0.0%' },
]
