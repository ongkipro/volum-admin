export const WEB_TRAFFIC_SERIES = [
  {
    day: 'Mon',
    sessions: 14200,
    conversions: 412,
    earnings: 4800,
    profit: 2100,
  },
  {
    day: 'Tue',
    sessions: 16800,
    conversions: 498,
    earnings: 5620,
    profit: 2680,
  },
  {
    day: 'Wed',
    sessions: 15900,
    conversions: 465,
    earnings: 5190,
    profit: 2410,
  },
  {
    day: 'Thu',
    sessions: 18400,
    conversions: 562,
    earnings: 6480,
    profit: 3120,
  },
  {
    day: 'Fri',
    sessions: 21200,
    conversions: 641,
    earnings: 7240,
    profit: 3580,
  },
  {
    day: 'Sat',
    sessions: 17400,
    conversions: 518,
    earnings: 6150,
    profit: 2920,
  },
  {
    day: 'Sun',
    sessions: 15100,
    conversions: 446,
    earnings: 5420,
    profit: 2540,
  },
]

export const WEB_ACQUISITION = [
  { name: 'Organic Search', value: 48200 },
  { name: 'Direct', value: 29400 },
  { name: 'Referral', value: 18600 },
  { name: 'Paid Social', value: 12900 },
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
  {
    code: 'US',
    label: 'United States',
    delta: '+27.4%',
    positive: true,
    amount: '$19,990.00',
    count: 44820,
    percent: 100,
  },
  {
    code: 'ID',
    label: 'Indonesia',
    delta: '+20.1%',
    positive: true,
    amount: '$8,420.00',
    count: 24190,
    percent: 54,
  },
  {
    code: 'DE',
    label: 'Germany',
    delta: '+10.9%',
    positive: true,
    amount: '$6,290.00',
    count: 16420,
    percent: 37,
  },
  {
    code: 'SG',
    label: 'Singapore',
    delta: '+4.8%',
    positive: true,
    amount: '$4,910.00',
    count: 12840,
    percent: 29,
  },
  {
    code: 'FR',
    label: 'France',
    delta: '-1.8%',
    positive: false,
    amount: '$3,140.00',
    count: 9240,
    percent: 21,
  },
]

export const WEB_MONTHLY_EARNINGS = [
  { month: 'Jan', revenue: 38, net: 26 },
  { month: 'Feb', revenue: 46, net: 31 },
  { month: 'Mar', revenue: 54, net: 38 },
  { month: 'Apr', revenue: 49, net: 34 },
  { month: 'May', revenue: 62, net: 44 },
  { month: 'Jun', revenue: 71, net: 51 },
]

export const WEB_CAMPAIGN_METRICS = [
  { label: 'Emails sent', value: '1,503', delta: '-0.3%', positive: false },
  { label: 'Opened', value: '6,043', delta: '+2.1%', positive: true },
  { label: 'Clicked', value: '600', delta: '-2.1%', positive: false },
  { label: 'Subscribe', value: '490', delta: '+8.5%', positive: true },
  { label: 'Complaints', value: '490', delta: '+4.5%', positive: true },
  { label: 'Unsubscribe', value: '1,200', delta: '-0.5%', positive: false },
]

export const WEB_SUPPORT_TICKETS = {
  newTickets: 40,
  openTickets: 25,
  responseTime: '18 min',
  resolvedPct: 88,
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

export type AiPeriod = '24H' | '7D' | '30D' | '90D'

export type AiMemberUsageRow = {
  id: string
  member: string
  avatar: string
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
  cacheHitPct: number
  usageSeries: {
    day: string
    tokensM: number
    inputM: number
    outputM: number
    cost: number
  }[]
  costBreakdown: {
    day: string
    inputUsd: number
    outputUsd: number
  }[]
  models: {
    name: string
    share: number
    tokensM: number
    costUsd: number
  }[]
  members: AiMemberUsageRow[]
}

export const AI_MODEL_COMPARISON = [
  {
    model: 'Gemini Pro',
    teamPct: 45,
    benchmarkPct: 75,
    delta: '-30% vs benchmark',
  },
  {
    model: 'Deep Research',
    teamPct: 37,
    benchmarkPct: 55,
    delta: '-18% vs benchmark',
  },
  {
    model: 'Claude Sonnet',
    teamPct: 58,
    benchmarkPct: 71,
    delta: '-13% vs benchmark',
  },
  {
    model: 'GPT-5 Mini',
    teamPct: 24,
    benchmarkPct: 30,
    delta: '-6% vs benchmark',
  },
]

export const AI_TOP_COUNTRIES = [
  { code: 'US', country: 'United States', count: '6,840', pct: 88 },
  { code: 'ID', country: 'Indonesia', count: '4,592', pct: 64 },
  { code: 'UK', country: 'United Kingdom', count: '3,952', pct: 54 },
  { code: 'DE', country: 'Germany', count: '2,140', pct: 32 },
  { code: 'NL', country: 'Netherlands', count: '963', pct: 18 },
]

export const AI_PERIOD_METRICS: Record<AiPeriod, AiPeriodDataset> = {
  '24H': {
    totalTokensM: 18.6,
    additionalTokensM: 4.2,
    spendUsd: 224,
    requestsTotal: 9840,
    cacheHitPct: 68.4,
    usageSeries: [
      { day: '00:00', tokensM: 1.9, inputM: 1.2, outputM: 0.7, cost: 22 },
      { day: '04:00', tokensM: 1.4, inputM: 0.9, outputM: 0.5, cost: 17 },
      { day: '08:00', tokensM: 3.1, inputM: 1.9, outputM: 1.2, cost: 38 },
      { day: '12:00', tokensM: 4.4, inputM: 2.8, outputM: 1.6, cost: 54 },
      { day: '16:00', tokensM: 4.8, inputM: 3.1, outputM: 1.7, cost: 58 },
      { day: '20:00', tokensM: 3.0, inputM: 1.9, outputM: 1.1, cost: 35 },
    ],
    costBreakdown: [
      { day: '00:00', inputUsd: 13, outputUsd: 9 },
      { day: '04:00', inputUsd: 10, outputUsd: 7 },
      { day: '08:00', inputUsd: 23, outputUsd: 15 },
      { day: '12:00', inputUsd: 33, outputUsd: 21 },
      { day: '16:00', inputUsd: 35, outputUsd: 23 },
      { day: '20:00', inputUsd: 21, outputUsd: 14 },
    ],
    models: [
      { name: 'Gemini Pro', share: 44, tokensM: 8.2, costUsd: 98 },
      { name: 'Claude Sonnet', share: 30, tokensM: 5.6, costUsd: 74 },
      { name: 'GPT-5 Mini', share: 18, tokensM: 3.3, costUsd: 40 },
      { name: 'Llama Local', share: 8, tokensM: 1.5, costUsd: 12 },
    ],
    members: [
      {
        id: 'mem-1',
        member: 'Jonas Park',
        avatar: '/images/avatars/avatar-6.jpg',
        team: 'Platform Eng',
        calls: 3640,
        tokensM: 6.4,
        costUsd: 76.8,
        changePct: 9.4,
      },
      {
        id: 'mem-2',
        member: 'Nadia Kusuma',
        avatar: '/images/avatars/avatar-8.jpg',
        team: 'Growth Ops',
        calls: 2890,
        tokensM: 5.1,
        costUsd: 61.2,
        changePct: 6.8,
      },
      {
        id: 'mem-3',
        member: 'Toby Belhome',
        avatar: '/images/avatars/avatar-7.jpg',
        team: 'Design Eng',
        calls: 1940,
        tokensM: 3.9,
        costUsd: 46.8,
        changePct: -2.1,
      },
      {
        id: 'mem-4',
        member: 'Sofia Almeida',
        avatar: '/images/avatars/avatar-10.jpg',
        team: 'QA Systems',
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
    cacheHitPct: 68.4,
    usageSeries: [
      { day: 'Mon', tokensM: 12.4, inputM: 7.8, outputM: 4.6, cost: 148 },
      { day: 'Tue', tokensM: 16.2, inputM: 10.1, outputM: 6.1, cost: 194 },
      { day: 'Wed', tokensM: 14.9, inputM: 9.3, outputM: 5.6, cost: 178 },
      { day: 'Thu', tokensM: 19.8, inputM: 12.4, outputM: 7.4, cost: 237 },
      { day: 'Fri', tokensM: 22.1, inputM: 13.8, outputM: 8.3, cost: 265 },
      { day: 'Sat', tokensM: 13.5, inputM: 8.4, outputM: 5.1, cost: 162 },
      { day: 'Sun', tokensM: 15.2, inputM: 9.6, outputM: 5.6, cost: 182 },
    ],
    costBreakdown: [
      { day: 'Mon', inputUsd: 92, outputUsd: 56 },
      { day: 'Tue', inputUsd: 120, outputUsd: 74 },
      { day: 'Wed', inputUsd: 110, outputUsd: 68 },
      { day: 'Thu', inputUsd: 147, outputUsd: 90 },
      { day: 'Fri', inputUsd: 164, outputUsd: 101 },
      { day: 'Sat', inputUsd: 100, outputUsd: 62 },
      { day: 'Sun', inputUsd: 112, outputUsd: 70 },
    ],
    models: [
      { name: 'Gemini Pro', share: 42, tokensM: 47.9, costUsd: 574 },
      { name: 'Claude Sonnet', share: 31, tokensM: 35.4, costUsd: 452 },
      { name: 'GPT-5 Mini', share: 19, tokensM: 21.7, costUsd: 248 },
      { name: 'Llama Local', share: 8, tokensM: 9.1, costUsd: 92 },
    ],
    members: [
      {
        id: 'mem-1',
        member: 'Jonas Park',
        avatar: '/images/avatars/avatar-6.jpg',
        team: 'Platform Eng',
        calls: 18940,
        tokensM: 38.4,
        costUsd: 460.8,
        changePct: 16.4,
      },
      {
        id: 'mem-2',
        member: 'Nadia Kusuma',
        avatar: '/images/avatars/avatar-8.jpg',
        team: 'Growth Ops',
        calls: 14200,
        tokensM: 32.1,
        costUsd: 385.2,
        changePct: 12.1,
      },
      {
        id: 'mem-3',
        member: 'Toby Belhome',
        avatar: '/images/avatars/avatar-7.jpg',
        team: 'Design Eng',
        calls: 9810,
        tokensM: 24.8,
        costUsd: 297.6,
        changePct: -3.4,
      },
      {
        id: 'mem-4',
        member: 'Sofia Almeida',
        avatar: '/images/avatars/avatar-10.jpg',
        team: 'QA Systems',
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
    cacheHitPct: 71.2,
    usageSeries: [
      { day: 'W1', tokensM: 96.4, inputM: 60.2, outputM: 36.2, cost: 1148 },
      { day: 'W2', tokensM: 112.8, inputM: 70.4, outputM: 42.4, cost: 1344 },
      { day: 'W3', tokensM: 124.2, inputM: 77.5, outputM: 46.7, cost: 1480 },
      { day: 'W4', tokensM: 135.0, inputM: 84.1, outputM: 50.9, cost: 1608 },
    ],
    costBreakdown: [
      { day: 'W1', inputUsd: 710, outputUsd: 438 },
      { day: 'W2', inputUsd: 830, outputUsd: 514 },
      { day: 'W3', inputUsd: 916, outputUsd: 564 },
      { day: 'W4', inputUsd: 996, outputUsd: 612 },
    ],
    models: [
      { name: 'Gemini Pro', share: 40, tokensM: 187.4, costUsd: 2232 },
      { name: 'Claude Sonnet', share: 33, tokensM: 154.6, costUsd: 1898 },
      { name: 'GPT-5 Mini', share: 18, tokensM: 84.3, costUsd: 1004 },
      { name: 'Llama Local', share: 9, tokensM: 42.1, costUsd: 446 },
    ],
    members: [
      {
        id: 'mem-1',
        member: 'Jonas Park',
        avatar: '/images/avatars/avatar-6.jpg',
        team: 'Platform Eng',
        calls: 76400,
        tokensM: 158.2,
        costUsd: 1898.4,
        changePct: 21.8,
      },
      {
        id: 'mem-2',
        member: 'Nadia Kusuma',
        avatar: '/images/avatars/avatar-8.jpg',
        team: 'Growth Ops',
        calls: 58100,
        tokensM: 129.6,
        costUsd: 1555.2,
        changePct: 14.3,
      },
      {
        id: 'mem-3',
        member: 'Toby Belhome',
        avatar: '/images/avatars/avatar-7.jpg',
        team: 'Design Eng',
        calls: 40200,
        tokensM: 101.4,
        costUsd: 1216.8,
        changePct: 4.9,
      },
      {
        id: 'mem-4',
        member: 'Sofia Almeida',
        avatar: '/images/avatars/avatar-10.jpg',
        team: 'QA Systems',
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
    cacheHitPct: 74.1,
    usageSeries: [
      { day: 'Oct', tokensM: 412.0, inputM: 256.8, outputM: 155.2, cost: 4890 },
      { day: 'Nov', tokensM: 468.2, inputM: 291.6, outputM: 176.6, cost: 5540 },
      { day: 'Dec', tokensM: 504.0, inputM: 314.0, outputM: 190.0, cost: 5990 },
    ],
    costBreakdown: [
      { day: 'Oct', inputUsd: 3040, outputUsd: 1850 },
      { day: 'Nov', inputUsd: 3440, outputUsd: 2100 },
      { day: 'Dec', inputUsd: 3720, outputUsd: 2270 },
    ],
    models: [
      { name: 'Gemini Pro', share: 39, tokensM: 539.8, costUsd: 6404 },
      { name: 'Claude Sonnet', share: 34, tokensM: 470.6, costUsd: 5583 },
      { name: 'GPT-5 Mini', share: 18, tokensM: 249.2, costUsd: 2956 },
      { name: 'Llama Local', share: 9, tokensM: 124.6, costUsd: 1477 },
    ],
    members: [
      {
        id: 'mem-1',
        member: 'Jonas Park',
        avatar: '/images/avatars/avatar-6.jpg',
        team: 'Platform Eng',
        calls: 228400,
        tokensM: 468.4,
        costUsd: 5560.2,
        changePct: 28.4,
      },
      {
        id: 'mem-2',
        member: 'Nadia Kusuma',
        avatar: '/images/avatars/avatar-8.jpg',
        team: 'Growth Ops',
        calls: 174200,
        tokensM: 386.2,
        costUsd: 4580.4,
        changePct: 19.6,
      },
      {
        id: 'mem-3',
        member: 'Toby Belhome',
        avatar: '/images/avatars/avatar-7.jpg',
        team: 'Design Eng',
        calls: 119800,
        tokensM: 298.4,
        costUsd: 3542.6,
        changePct: 11.2,
      },
      {
        id: 'mem-4',
        member: 'Sofia Almeida',
        avatar: '/images/avatars/avatar-10.jpg',
        team: 'QA Systems',
        calls: 90000,
        tokensM: 231.2,
        costUsd: 2736.8,
        changePct: 6.4,
      },
    ],
  },
}
