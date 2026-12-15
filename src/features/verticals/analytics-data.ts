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
  { label: 'United States', count: 44820, percent: 100 },
  { label: 'Indonesia', count: 24190, percent: 54 },
  { label: 'Germany', count: 16420, percent: 37 },
  { label: 'Singapore', count: 12840, percent: 29 },
]

export const WEB_EARNING_REPORTS = [
  { day: 'Mon', earnings: 4800, profit: 2100, expense: 1120 },
  { day: 'Tue', earnings: 5620, profit: 2680, expense: 1240 },
  { day: 'Wed', earnings: 5190, profit: 2410, expense: 1180 },
  { day: 'Thu', earnings: 6480, profit: 3120, expense: 1410 },
  { day: 'Fri', earnings: 7240, profit: 3580, expense: 1560 },
  { day: 'Sat', earnings: 6150, profit: 2920, expense: 1320 },
  { day: 'Sun', earnings: 5420, profit: 2540, expense: 1190 },
]

export const WEB_DAILY_SALES_SERIES = [
  { day: 'Mon', sales: 14200 },
  { day: 'Tue', sales: 16400 },
  { day: 'Wed', sales: 15800 },
  { day: 'Thu', sales: 19200 },
  { day: 'Fri', sales: 21600 },
  { day: 'Sat', sales: 18400 },
  { day: 'Sun', sales: 17100 },
]

export const WEB_SUPPORT_TICKETS = {
  newTickets: 142,
  openTickets: 28,
  responseTime: '18m',
  resolvedPct: 86,
  items: [
    {
      id: 'TCK-401',
      subject: 'Webhook signature mismatch on staging',
      status: 'Open',
      time: '12m ago',
    },
    {
      id: 'TCK-398',
      subject: 'Custom domain SSL provisioning delay',
      status: 'In progress',
      time: '44m ago',
    },
    {
      id: 'TCK-392',
      subject: 'Export timeout for 90-day analytics window',
      status: 'Resolved',
      time: '2h ago',
    },
  ],
}

export const WEB_SALES_OVERVIEW = {
  ordersPct: 62.2,
  visitsPct: 37.8,
  ordersCount: 6440,
  visitsCount: 12749,
  totalEarning: 46800,
  avgDailySales: 18420,
}

export type AiPeriod = '24H' | '7D' | '30D' | '90D'

export type AiMemberUsageRow = {
  id: string
  member: string
  team: string
  calls: number
  tokensM: number
  costUsd: number
  changePct: number
}

type AiPeriodDataset = {
  totalTokensM: number
  additionalTokensM: number
  spendUsd: number
  requestsTotal: number
  medianLatencyMs: number
  cacheHitPct: number
  usageSeries: {
    day: string
    tokensM: number
    cost: number
    requests: number
    latencyMs: number
  }[]
  costBreakdown: {
    day: string
    inputUsd: number
    outputUsd: number
    cachedUsd: number
  }[]
  models: {
    name: string
    share: number
    tokensM: number
    costUsd: number
    requests: number
    avgLatencyMs: number
    fill: string
  }[]
  members: AiMemberUsageRow[]
}

export const AI_PERIOD_METRICS: Record<AiPeriod, AiPeriodDataset> = {
  '24H': {
    totalTokensM: 18.6,
    additionalTokensM: 4.2,
    spendUsd: 224,
    requestsTotal: 9840,
    medianLatencyMs: 590,
    cacheHitPct: 46.2,
    usageSeries: [
      { day: '00:00', tokensM: 1.9, cost: 22, requests: 980, latencyMs: 560 },
      { day: '04:00', tokensM: 1.4, cost: 17, requests: 760, latencyMs: 540 },
      { day: '08:00', tokensM: 3.1, cost: 38, requests: 1620, latencyMs: 595 },
      { day: '12:00', tokensM: 4.4, cost: 54, requests: 2340, latencyMs: 620 },
      { day: '16:00', tokensM: 4.8, cost: 58, requests: 2510, latencyMs: 610 },
      { day: '20:00', tokensM: 3.0, cost: 35, requests: 1630, latencyMs: 575 },
    ],
    costBreakdown: [
      { day: '00:00', inputUsd: 11, outputUsd: 8, cachedUsd: 3 },
      { day: '04:00', inputUsd: 9, outputUsd: 6, cachedUsd: 2 },
      { day: '08:00', inputUsd: 19, outputUsd: 14, cachedUsd: 5 },
      { day: '12:00', inputUsd: 28, outputUsd: 19, cachedUsd: 7 },
      { day: '16:00', inputUsd: 30, outputUsd: 21, cachedUsd: 7 },
      { day: '20:00', inputUsd: 18, outputUsd: 12, cachedUsd: 5 },
    ],
    models: [
      {
        name: 'Gemini Pro',
        share: 44,
        tokensM: 8.2,
        costUsd: 98,
        requests: 4320,
        avgLatencyMs: 540,
        fill: 'var(--chart-1)',
      },
      {
        name: 'Claude Sonnet',
        share: 30,
        tokensM: 5.6,
        costUsd: 74,
        requests: 2940,
        avgLatencyMs: 640,
        fill: 'var(--chart-2)',
      },
      {
        name: 'GPT-5 Mini',
        share: 18,
        tokensM: 3.3,
        costUsd: 40,
        requests: 1760,
        avgLatencyMs: 510,
        fill: 'var(--chart-3)',
      },
      {
        name: 'Llama Local',
        share: 8,
        tokensM: 1.5,
        costUsd: 12,
        requests: 820,
        avgLatencyMs: 410,
        fill: 'var(--chart-4)',
      },
    ],
    members: [
      {
        id: 'mem-1',
        member: 'Jonas Park',
        team: 'Platform',
        calls: 3640,
        tokensM: 6.4,
        costUsd: 76.8,
        changePct: 9.4,
      },
      {
        id: 'mem-2',
        member: 'Nadia Kusuma',
        team: 'Growth',
        calls: 2890,
        tokensM: 5.1,
        costUsd: 61.2,
        changePct: 6.8,
      },
      {
        id: 'mem-3',
        member: 'Toby Belhome',
        team: 'Design Eng',
        calls: 1940,
        tokensM: 3.9,
        costUsd: 46.8,
        changePct: -2.1,
      },
      {
        id: 'mem-4',
        member: 'Sofia Almeida',
        team: 'QA Ops',
        calls: 1370,
        tokensM: 3.2,
        costUsd: 39.2,
        changePct: 4.5,
      },
    ],
  },
  '7D': {
    totalTokensM: 114.1,
    additionalTokensM: 21.8,
    spendUsd: 1366,
    requestsTotal: 50370,
    medianLatencyMs: 640,
    cacheHitPct: 41.6,
    usageSeries: [
      { day: 'Mon', tokensM: 12.4, cost: 148, requests: 5420, latencyMs: 625 },
      { day: 'Tue', tokensM: 16.2, cost: 194, requests: 7180, latencyMs: 650 },
      { day: 'Wed', tokensM: 14.9, cost: 178, requests: 6590, latencyMs: 640 },
      { day: 'Thu', tokensM: 19.8, cost: 237, requests: 8740, latencyMs: 665 },
      { day: 'Fri', tokensM: 22.1, cost: 265, requests: 9760, latencyMs: 670 },
      { day: 'Sat', tokensM: 13.5, cost: 162, requests: 5950, latencyMs: 610 },
      { day: 'Sun', tokensM: 15.2, cost: 182, requests: 6730, latencyMs: 620 },
    ],
    costBreakdown: [
      { day: 'Mon', inputUsd: 78, outputUsd: 52, cachedUsd: 18 },
      { day: 'Tue', inputUsd: 102, outputUsd: 68, cachedUsd: 24 },
      { day: 'Wed', inputUsd: 94, outputUsd: 62, cachedUsd: 22 },
      { day: 'Thu', inputUsd: 125, outputUsd: 82, cachedUsd: 30 },
      { day: 'Fri', inputUsd: 139, outputUsd: 92, cachedUsd: 34 },
      { day: 'Sat', inputUsd: 85, outputUsd: 57, cachedUsd: 20 },
      { day: 'Sun', inputUsd: 96, outputUsd: 64, cachedUsd: 22 },
    ],
    models: [
      {
        name: 'Gemini Pro',
        share: 42,
        tokensM: 47.9,
        costUsd: 574,
        requests: 21155,
        avgLatencyMs: 580,
        fill: 'var(--chart-1)',
      },
      {
        name: 'Claude Sonnet',
        share: 31,
        tokensM: 35.4,
        costUsd: 452,
        requests: 15615,
        avgLatencyMs: 690,
        fill: 'var(--chart-2)',
      },
      {
        name: 'GPT-5 Mini',
        share: 19,
        tokensM: 21.7,
        costUsd: 248,
        requests: 9570,
        avgLatencyMs: 545,
        fill: 'var(--chart-3)',
      },
      {
        name: 'Llama Local',
        share: 8,
        tokensM: 9.1,
        costUsd: 92,
        requests: 4030,
        avgLatencyMs: 430,
        fill: 'var(--chart-4)',
      },
    ],
    members: [
      {
        id: 'mem-1',
        member: 'Jonas Park',
        team: 'Platform',
        calls: 18940,
        tokensM: 38.4,
        costUsd: 460.8,
        changePct: 16.4,
      },
      {
        id: 'mem-2',
        member: 'Nadia Kusuma',
        team: 'Growth',
        calls: 14200,
        tokensM: 32.1,
        costUsd: 385.2,
        changePct: 12.1,
      },
      {
        id: 'mem-3',
        member: 'Toby Belhome',
        team: 'Design Eng',
        calls: 9810,
        tokensM: 24.8,
        costUsd: 297.6,
        changePct: -3.4,
      },
      {
        id: 'mem-4',
        member: 'Sofia Almeida',
        team: 'QA Ops',
        calls: 7420,
        tokensM: 18.8,
        costUsd: 222.4,
        changePct: 8.7,
      },
    ],
  },
  '30D': {
    totalTokensM: 468.4,
    additionalTokensM: 86.2,
    spendUsd: 5580,
    requestsTotal: 204900,
    medianLatencyMs: 668,
    cacheHitPct: 39.4,
    usageSeries: [
      { day: 'W1', tokensM: 96.4, cost: 1148, requests: 42100, latencyMs: 650 },
      {
        day: 'W2',
        tokensM: 112.8,
        cost: 1344,
        requests: 49200,
        latencyMs: 664,
      },
      {
        day: 'W3',
        tokensM: 124.2,
        cost: 1480,
        requests: 54400,
        latencyMs: 678,
      },
      {
        day: 'W4',
        tokensM: 135.0,
        cost: 1608,
        requests: 59200,
        latencyMs: 682,
      },
    ],
    costBreakdown: [
      { day: 'W1', inputUsd: 598, outputUsd: 392, cachedUsd: 158 },
      { day: 'W2', inputUsd: 702, outputUsd: 464, cachedUsd: 178 },
      { day: 'W3', inputUsd: 774, outputUsd: 510, cachedUsd: 196 },
      { day: 'W4', inputUsd: 842, outputUsd: 554, cachedUsd: 212 },
    ],
    models: [
      {
        name: 'Gemini Pro',
        share: 40,
        tokensM: 187.4,
        costUsd: 2232,
        requests: 81960,
        avgLatencyMs: 605,
        fill: 'var(--chart-1)',
      },
      {
        name: 'Claude Sonnet',
        share: 33,
        tokensM: 154.6,
        costUsd: 1898,
        requests: 67617,
        avgLatencyMs: 710,
        fill: 'var(--chart-2)',
      },
      {
        name: 'GPT-5 Mini',
        share: 18,
        tokensM: 84.3,
        costUsd: 1004,
        requests: 36882,
        avgLatencyMs: 560,
        fill: 'var(--chart-3)',
      },
      {
        name: 'Llama Local',
        share: 9,
        tokensM: 42.1,
        costUsd: 446,
        requests: 18441,
        avgLatencyMs: 440,
        fill: 'var(--chart-4)',
      },
    ],
    members: [
      {
        id: 'mem-1',
        member: 'Jonas Park',
        team: 'Platform',
        calls: 76400,
        tokensM: 158.2,
        costUsd: 1898.4,
        changePct: 21.8,
      },
      {
        id: 'mem-2',
        member: 'Nadia Kusuma',
        team: 'Growth',
        calls: 58100,
        tokensM: 129.6,
        costUsd: 1555.2,
        changePct: 14.3,
      },
      {
        id: 'mem-3',
        member: 'Toby Belhome',
        team: 'Design Eng',
        calls: 40200,
        tokensM: 101.4,
        costUsd: 1216.8,
        changePct: 4.9,
      },
      {
        id: 'mem-4',
        member: 'Sofia Almeida',
        team: 'QA Ops',
        calls: 30200,
        tokensM: 79.2,
        costUsd: 909.6,
        changePct: -1.8,
      },
    ],
  },
  '90D': {
    totalTokensM: 1384.2,
    additionalTokensM: 264.5,
    spendUsd: 16420,
    requestsTotal: 612400,
    medianLatencyMs: 685,
    cacheHitPct: 37.8,
    usageSeries: [
      {
        day: 'Oct',
        tokensM: 412.0,
        cost: 4890,
        requests: 182400,
        latencyMs: 695,
      },
      {
        day: 'Nov',
        tokensM: 468.2,
        cost: 5540,
        requests: 206800,
        latencyMs: 684,
      },
      {
        day: 'Dec',
        tokensM: 504.0,
        cost: 5990,
        requests: 223200,
        latencyMs: 676,
      },
    ],
    costBreakdown: [
      { day: 'Oct', inputUsd: 2560, outputUsd: 1690, cachedUsd: 640 },
      { day: 'Nov', inputUsd: 2890, outputUsd: 1920, cachedUsd: 730 },
      { day: 'Dec', inputUsd: 3120, outputUsd: 2070, cachedUsd: 800 },
    ],
    models: [
      {
        name: 'Gemini Pro',
        share: 39,
        tokensM: 539.8,
        costUsd: 6404,
        requests: 238836,
        avgLatencyMs: 620,
        fill: 'var(--chart-1)',
      },
      {
        name: 'Claude Sonnet',
        share: 34,
        tokensM: 470.6,
        costUsd: 5583,
        requests: 208216,
        avgLatencyMs: 725,
        fill: 'var(--chart-2)',
      },
      {
        name: 'GPT-5 Mini',
        share: 18,
        tokensM: 249.2,
        costUsd: 2956,
        requests: 110232,
        avgLatencyMs: 570,
        fill: 'var(--chart-3)',
      },
      {
        name: 'Llama Local',
        share: 9,
        tokensM: 124.6,
        costUsd: 1477,
        requests: 55116,
        avgLatencyMs: 450,
        fill: 'var(--chart-4)',
      },
    ],
    members: [
      {
        id: 'mem-1',
        member: 'Jonas Park',
        team: 'Platform',
        calls: 228400,
        tokensM: 468.4,
        costUsd: 5560.2,
        changePct: 28.4,
      },
      {
        id: 'mem-2',
        member: 'Nadia Kusuma',
        team: 'Growth',
        calls: 174200,
        tokensM: 386.2,
        costUsd: 4580.4,
        changePct: 19.6,
      },
      {
        id: 'mem-3',
        member: 'Toby Belhome',
        team: 'Design Eng',
        calls: 119800,
        tokensM: 298.4,
        costUsd: 3542.6,
        changePct: 11.2,
      },
      {
        id: 'mem-4',
        member: 'Sofia Almeida',
        team: 'QA Ops',
        calls: 90000,
        tokensM: 231.2,
        costUsd: 2736.8,
        changePct: 6.4,
      },
    ],
  },
}

export const STORAGE_QUOTA = [
  { name: 'Video & Media', gb: 412, fill: 'var(--chart-1)' },
  { name: 'Design Assets', gb: 238, fill: 'var(--chart-2)' },
  { name: 'Backups', gb: 164, fill: 'var(--chart-3)' },
  { name: 'Documents', gb: 86, fill: 'var(--chart-4)' },
]

export const STORAGE_TRANSFERS_BY_PERIOD: Record<
  '12m' | '30d' | '7d',
  { label: string; uploadGb: number; downloadGb: number }[]
> = {
  '12m': [
    { label: 'Jul', uploadGb: 110, downloadGb: 240 },
    { label: 'Aug', uploadGb: 138, downloadGb: 295 },
    { label: 'Sep', uploadGb: 124, downloadGb: 280 },
    { label: 'Oct', uploadGb: 162, downloadGb: 342 },
    { label: 'Nov', uploadGb: 179, downloadGb: 390 },
    { label: 'Dec', uploadGb: 194, downloadGb: 415 },
  ],
  '30d': [
    { label: 'W1', uploadGb: 42, downloadGb: 88 },
    { label: 'W2', uploadGb: 51, downloadGb: 104 },
    { label: 'W3', uploadGb: 47, downloadGb: 96 },
    { label: 'W4', uploadGb: 54, downloadGb: 127 },
  ],
  '7d': [
    { label: 'Mon', uploadGb: 8, downloadGb: 19 },
    { label: 'Tue', uploadGb: 12, downloadGb: 24 },
    { label: 'Wed', uploadGb: 10, downloadGb: 21 },
    { label: 'Thu', uploadGb: 14, downloadGb: 28 },
    { label: 'Fri', uploadGb: 16, downloadGb: 31 },
    { label: 'Sat', uploadGb: 7, downloadGb: 15 },
    { label: 'Sun', uploadGb: 9, downloadGb: 18 },
  ],
}

export const USER_UPLOAD_ACTIVITY = [
  { day: 'Mon', uploads: 38, shares: 14 },
  { day: 'Tue', uploads: 52, shares: 19 },
  { day: 'Wed', uploads: 46, shares: 16 },
  { day: 'Thu', uploads: 64, shares: 24 },
  { day: 'Fri', uploads: 71, shares: 29 },
  { day: 'Sat', uploads: 28, shares: 9 },
  { day: 'Sun', uploads: 34, shares: 11 },
]

export type RecentStorageFile = {
  id: string
  name: string
  type: 'Document' | 'Video' | 'Archive' | 'Design' | 'Upload'
  size: string
  modified: string
}

export const INITIAL_RECENT_FILES: RecentStorageFile[] = [
  {
    id: 'file-1',
    name: 'q4-board-deck.pdf',
    type: 'Document',
    size: '14.2 MB',
    modified: '2026-12-14',
  },
  {
    id: 'file-2',
    name: 'checkout-motion-spec.mp4',
    type: 'Video',
    size: '184.0 MB',
    modified: '2026-12-14',
  },
  {
    id: 'file-3',
    name: 'volum-tokens-backup.tar.gz',
    type: 'Archive',
    size: '42.8 MB',
    modified: '2026-12-13',
  },
  {
    id: 'file-4',
    name: 'hero-product-renders.zip',
    type: 'Design',
    size: '96.4 MB',
    modified: '2026-12-12',
  },
  {
    id: 'file-5',
    name: 'enterprise-sla-contract.pdf',
    type: 'Document',
    size: '4.6 MB',
    modified: '2026-12-11',
  },
  {
    id: 'file-6',
    name: 'onboarding-walkthrough-1080p.mp4',
    type: 'Video',
    size: '142.5 MB',
    modified: '2026-12-10',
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

export const CRYPTO_PORTFOLIO_DELTAS: Record<
  '24H' | '7D' | '1M' | '1Y',
  { value: number; deltaLabel: string }
> = {
  '24H': {
    value: 189240,
    deltaLabel: '+3.7% ($6,840) over the last 24 hours',
  },
  '7D': {
    value: 189240,
    deltaLabel: '+8.8% ($15,240) across the trailing 7 days',
  },
  '1M': {
    value: 189240,
    deltaLabel: '+17.5% ($28,240) over trailing 30 days',
  },
  '1Y': {
    value: 189240,
    deltaLabel: '+68.9% ($77,240) year to date',
  },
}

export const CRYPTO_FUNDING_ACCOUNTS = [
  'Treasury USD Vault',
  'USDC Operational Pool',
  'Wire Clearing Account',
]

export const CRYPTO_COINS = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 96400,
    holding: 1.15,
    change: '+4.2%',
    fill: 'var(--chart-1)',
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    price: 3480,
    holding: 14.2,
    change: '+2.9%',
    fill: 'var(--chart-2)',
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    price: 188,
    holding: 110.0,
    change: '+6.1%',
    fill: 'var(--chart-3)',
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    price: 1,
    holding: 8280,
    change: '0.0%',
    fill: 'var(--chart-4)',
  },
]
