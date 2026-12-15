export const AFFILIATE_SERIES = [
  { day: 'Dec 08', clicks: 1840, commission: 410 },
  { day: 'Dec 09', clicks: 2120, commission: 490 },
  { day: 'Dec 10', clicks: 1960, commission: 445 },
  { day: 'Dec 11', clicks: 2490, commission: 615 },
  { day: 'Dec 12', clicks: 2880, commission: 720 },
  { day: 'Dec 13', clicks: 2610, commission: 660 },
  { day: 'Dec 14', clicks: 3140, commission: 810 },
]

export const AFFILIATE_TIMEFRAME_DATA: Record<
  'today' | '7d' | 'month',
  {
    commissions: string
    commDelta: string
    clicks: string
    clicksDelta: string
    convRate: string
    convDelta: string
    series: { day: string; clicks: number; commission: number }[]
  }
> = {
  today: {
    commissions: '$810',
    commDelta: '+18.2% vs yesterday',
    clicks: '3,140',
    clicksDelta: '+20.3% unique visitors',
    convRate: '3.68%',
    convDelta: '+0.6 pts intraday lift',
    series: [
      { day: '08:00', clicks: 410, commission: 95 },
      { day: '11:00', clicks: 680, commission: 175 },
      { day: '14:00', clicks: 790, commission: 210 },
      { day: '17:00', clicks: 660, commission: 185 },
      { day: '20:00', clicks: 600, commission: 145 },
    ],
  },
  '7d': {
    commissions: '$4,150',
    commDelta: '+14.6% vs prior 7 days',
    clicks: '17,040',
    clicksDelta: '+11.8% unique visitors',
    convRate: '3.42%',
    convDelta: '+0.4 pts improvement',
    series: AFFILIATE_SERIES,
  },
  month: {
    commissions: '$10,150',
    commDelta: '+22.4% vs last 30 days',
    clicks: '48,920',
    clicksDelta: '+16.2% unique visitors',
    convRate: '3.55%',
    convDelta: '+0.5 pts improvement',
    series: [
      { day: 'W1', clicks: 10400, commission: 2120 },
      { day: 'W2', clicks: 11800, commission: 2480 },
      { day: 'W3', clicks: 12920, commission: 2640 },
      { day: 'W4', clicks: 13800, commission: 2910 },
    ],
  },
}

export const AFFILIATE_CHANNELS = [
  {
    label: 'YouTube Reviews',
    valueLabel: '$4,280',
    percent: 100,
    sublabel: '42%',
  },
  {
    label: 'Comparison Guides',
    valueLabel: '$2,940',
    percent: 69,
    sublabel: '29%',
  },
  {
    label: 'Newsletter Slots',
    valueLabel: '$1,810',
    percent: 42,
    sublabel: '18%',
  },
  {
    label: 'Social Bio Links',
    valueLabel: '$1,120',
    percent: 26,
    sublabel: '11%',
  },
]

export const AFFILIATE_ACTIVITY = [
  {
    id: 'act-1',
    title: 'Monthly commission tier locked at Gold Partner (15% bonus)',
    time: '2 hours ago',
  },
  {
    id: 'act-2',
    title: 'payout PAY-301 settled $3,420.50 via Wise USD ••8812',
    time: 'Yesterday',
  },
  {
    id: 'act-3',
    title: 'Volum Audio Pro approved 2 new high-AOV referrals',
    time: '2 days ago',
  },
  {
    id: 'act-4',
    title: 'Newsletter slot UTM link surpassed 2,000 verified clicks',
    time: '4 days ago',
  },
]

export type CampaignStage = 'joined' | 'marketplace' | 'pending' | 'paused'

export const INITIAL_CAMPAIGNS: {
  id: string
  brand: string
  category: string
  commission: string
  cookieDays: number
  epc: string
  stage: CampaignStage
}[] = [
  {
    id: 'CMP-01',
    brand: 'Volum Audio Pro',
    category: 'Electronics',
    commission: '12% RevShare',
    cookieDays: 45,
    epc: '$1.84',
    stage: 'joined',
  },
  {
    id: 'CMP-02',
    brand: 'Nordic Desk Supply',
    category: 'Workspace',
    commission: '15% Per Order',
    cookieDays: 30,
    epc: '$2.15',
    stage: 'joined',
  },
  {
    id: 'CMP-03',
    brand: 'CloudPulse Monitoring',
    category: 'SaaS',
    commission: '25% Recurring',
    cookieDays: 60,
    epc: '$3.40',
    stage: 'marketplace',
  },
  {
    id: 'CMP-04',
    brand: 'Atelier Carry Co.',
    category: 'Travel Gear',
    commission: '10% RevShare',
    cookieDays: 30,
    epc: '$1.32',
    stage: 'marketplace',
  },
  {
    id: 'CMP-05',
    brand: 'StudioPress Hosting',
    category: 'SaaS',
    commission: '$65 CPA',
    cookieDays: 90,
    epc: '$2.95',
    stage: 'pending',
  },
  {
    id: 'CMP-06',
    brand: 'PixelGrid UI Kits',
    category: 'Digital',
    commission: '30% RevShare',
    cookieDays: 30,
    epc: '$1.90',
    stage: 'paused',
  },
]

export const INITIAL_TRACKING_LINKS = [
  {
    id: 'LNK-01',
    label: 'Holiday Headphones Roundup',
    channel: 'YouTube',
    shortUrl: 'https://go.volum.dev/r/anc-2026',
    clicks: 4820,
    conversions: 168,
    commission: 3140,
    active: true,
  },
  {
    id: 'LNK-02',
    label: 'Ergonomic Desk Setup Guide',
    channel: 'Blog SEO',
    shortUrl: 'https://go.volum.dev/r/desk-top10',
    clicks: 3410,
    conversions: 112,
    commission: 2290,
    active: true,
  },
  {
    id: 'LNK-03',
    label: 'Weekly Founder Digest #48',
    channel: 'Newsletter',
    shortUrl: 'https://go.volum.dev/r/digest-48',
    clicks: 2190,
    conversions: 79,
    commission: 1840,
    active: true,
  },
  {
    id: 'LNK-04',
    label: 'Spring Keyboard Comparison',
    channel: 'Social',
    shortUrl: 'https://go.volum.dev/r/keeb-75',
    clicks: 1240,
    conversions: 31,
    commission: 640,
    active: false,
  },
  {
    id: 'LNK-05',
    label: 'Q4 Creator Audio Kit Reel',
    channel: 'YouTube',
    shortUrl: 'https://go.volum.dev/r/creator-kit',
    clicks: 1980,
    conversions: 64,
    commission: 1280,
    active: true,
  },
  {
    id: 'LNK-06',
    label: 'Minimal Desk Risers Review',
    channel: 'Blog SEO',
    shortUrl: 'https://go.volum.dev/r/riser-pro',
    clicks: 1650,
    conversions: 52,
    commission: 890,
    active: true,
  },
  {
    id: 'LNK-07',
    label: 'SaaS Stack Buyers Issue #19',
    channel: 'Newsletter',
    shortUrl: 'https://go.volum.dev/r/saas-19',
    clicks: 1420,
    conversions: 47,
    commission: 1410,
    active: true,
  },
  {
    id: 'LNK-08',
    label: 'Carry-On Backpack Thread',
    channel: 'Social',
    shortUrl: 'https://go.volum.dev/r/pack-22l',
    clicks: 1180,
    conversions: 29,
    commission: 510,
    active: true,
  },
  {
    id: 'LNK-09',
    label: 'USB-C Power Hub Benchmark',
    channel: 'YouTube',
    shortUrl: 'https://go.volum.dev/r/gan-140w',
    clicks: 2340,
    conversions: 83,
    commission: 1120,
    active: true,
  },
  {
    id: 'LNK-10',
    label: 'Dual Monitor Arm Tear-down',
    channel: 'Blog SEO',
    shortUrl: 'https://go.volum.dev/r/arm-dual',
    clicks: 1710,
    conversions: 41,
    commission: 760,
    active: true,
  },
]

export const AFFILIATE_CONVERSIONS = [
  {
    id: 'CNV-771',
    campaign: 'Volum Audio Pro',
    link: 'Holiday Headphones Roundup',
    product: 'Studio Wireless ANC Headphones',
    country: 'United States',
    orderTotal: 249,
    commission: 29.88,
    status: 'approved' as const,
    date: '2026-12-14',
  },
  {
    id: 'CNV-772',
    campaign: 'Nordic Desk Supply',
    link: 'Ergonomic Desk Setup Guide',
    product: 'Minimal Aluminum Laptop Stand',
    country: 'Indonesia',
    orderTotal: 178,
    commission: 26.7,
    status: 'approved' as const,
    date: '2026-12-14',
  },
  {
    id: 'CNV-773',
    campaign: 'Nordic Desk Supply',
    link: 'Weekly Founder Digest #48',
    product: 'Walnut Desk Riser Bundle',
    country: 'Germany',
    orderTotal: 199,
    commission: 29.85,
    status: 'pending' as const,
    date: '2026-12-13',
  },
  {
    id: 'CNV-774',
    campaign: 'Volum Audio Pro',
    link: 'Holiday Headphones Roundup',
    product: 'Studio Wireless ANC (Dual)',
    country: 'Australia',
    orderTotal: 498,
    commission: 59.76,
    status: 'approved' as const,
    date: '2026-12-12',
  },
  {
    id: 'CNV-775',
    campaign: 'Nordic Desk Supply',
    link: 'Ergonomic Desk Setup Guide',
    product: 'Aluminum Monitor Shelf',
    country: 'United Kingdom',
    orderTotal: 89,
    commission: 13.35,
    status: 'reversed' as const,
    date: '2026-12-10',
  },
  {
    id: 'CNV-776',
    campaign: 'Volum Audio Pro',
    link: 'Q4 Creator Audio Kit Reel',
    product: 'USB-C Mastering Interface',
    country: 'Canada',
    orderTotal: 329,
    commission: 39.48,
    status: 'approved' as const,
    date: '2026-12-08',
  },
  {
    id: 'CNV-777',
    campaign: 'StudioPress Hosting',
    link: 'SaaS Stack Buyers Issue #19',
    product: 'Annual Pro Cluster Plan',
    country: 'Singapore',
    orderTotal: 420,
    commission: 65.0,
    status: 'pending' as const,
    date: '2026-12-04',
  },
  {
    id: 'CNV-778',
    campaign: 'Volum Audio Pro',
    link: 'USB-C Power Hub Benchmark',
    product: 'GaN 140W Desk Charger x2',
    country: 'Japan',
    orderTotal: 190,
    commission: 22.8,
    status: 'approved' as const,
    date: '2026-11-26',
  },
  {
    id: 'CNV-779',
    campaign: 'Nordic Desk Supply',
    link: 'Dual Monitor Arm Tear-down',
    product: 'Articulated Dual Arm Pro',
    country: 'Netherlands',
    orderTotal: 279,
    commission: 41.85,
    status: 'approved' as const,
    date: '2026-11-12',
  },
  {
    id: 'CNV-780',
    campaign: 'Volum Audio Pro',
    link: 'Holiday Headphones Roundup',
    product: 'Studio Wireless ANC Headphones',
    country: 'France',
    orderTotal: 249,
    commission: 29.88,
    status: 'approved' as const,
    date: '2026-10-08',
  },
]

export const INITIAL_PAYOUT_HISTORY = [
  {
    id: 'PAY-301',
    date: '2026-12-01',
    method: 'Wise USD ••8812',
    amount: 3420.5,
    status: 'paid' as const,
  },
  {
    id: 'PAY-284',
    date: '2026-11-01',
    method: 'Wise USD ••8812',
    amount: 2890.0,
    status: 'paid' as const,
  },
  {
    id: 'PAY-261',
    date: '2026-10-01',
    method: 'ACH Bank ••4019',
    amount: 2140.75,
    status: 'paid' as const,
  },
]
