export type SalesCadence = 'daily' | 'weekly' | 'monthly'

export const SALES_REVENUE_SERIES: Record<
  SalesCadence,
  { label: string; desktop: number; mobile: number; orders: number }[]
> = {
  daily: [
    { label: '09:00', desktop: 2400, mobile: 1480, orders: 22 },
    { label: '11:00', desktop: 3820, mobile: 2150, orders: 34 },
    { label: '13:00', desktop: 3190, mobile: 2640, orders: 29 },
    { label: '15:00', desktop: 4680, mobile: 3120, orders: 41 },
    { label: '17:00', desktop: 5120, mobile: 3490, orders: 47 },
    { label: '19:00', desktop: 4290, mobile: 3880, orders: 44 },
  ],
  weekly: [
    { label: 'Mon', desktop: 12400, mobile: 8200, orders: 142 },
    { label: 'Tue', desktop: 14800, mobile: 9100, orders: 165 },
    { label: 'Wed', desktop: 13200, mobile: 9850, orders: 158 },
    { label: 'Thu', desktop: 17100, mobile: 11200, orders: 194 },
    { label: 'Fri', desktop: 19400, mobile: 12900, orders: 228 },
    { label: 'Sat', desktop: 15900, mobile: 14100, orders: 215 },
    { label: 'Sun', desktop: 13600, mobile: 12300, orders: 181 },
  ],
  monthly: [
    { label: 'Jul', desktop: 58000, mobile: 39000, orders: 840 },
    { label: 'Aug', desktop: 64200, mobile: 43800, orders: 912 },
    { label: 'Sep', desktop: 61500, mobile: 47200, orders: 946 },
    { label: 'Oct', desktop: 71900, mobile: 51400, orders: 1084 },
    { label: 'Nov', desktop: 84200, mobile: 59800, orders: 1240 },
    { label: 'Dec', desktop: 91500, mobile: 64200, orders: 1368 },
  ],
}

export const SALES_BY_COUNTRY = [
  {
    label: 'United States',
    valueLabel: '$142,800',
    percent: 100,
    sublabel: '38%',
  },
  { label: 'Indonesia', valueLabel: '$78,400', percent: 55, sublabel: '21%' },
  { label: 'Australia', valueLabel: '$54,200', percent: 38, sublabel: '14%' },
  { label: 'Germany', valueLabel: '$41,900', percent: 29, sublabel: '11%' },
  { label: 'Singapore', valueLabel: '$32,100', percent: 22, sublabel: '9%' },
]

export const SALES_BEST_SELLERS = [
  {
    sku: 'VLM-SND-101',
    name: 'Studio Wireless ANC Headphones',
    category: 'Audio',
    image: '/images/products/headphones.jpg',
    units: 618,
    revenue: 153882,
    growth: '+18%',
  },
  {
    sku: 'VLM-WRK-204',
    name: 'Minimal Aluminum Laptop Stand',
    category: 'Workspace',
    image: '/images/products/laptop-stand.jpg',
    units: 492,
    revenue: 43788,
    growth: '+12%',
  },
  {
    sku: 'VLM-INP-309',
    name: 'Tactile 75% Mechanical Keyboard',
    category: 'Peripherals',
    image: '/images/products/keyboard.jpg',
    units: 435,
    revenue: 73515,
    growth: '+21%',
  },
  {
    sku: 'VLM-BAG-412',
    name: 'Weatherproof Transit Backpack 22L',
    category: 'Carry',
    image: '/images/products/backpack.jpg',
    units: 320,
    revenue: 46400,
    growth: '+9%',
  },
  {
    sku: 'VLM-PWR-508',
    name: 'GaN 140W USB-C Fast Charger',
    category: 'Power',
    image: '/images/products/charger.jpg',
    units: 284,
    revenue: 26980,
    growth: '+14%',
  },
]

export const TRACK_SALES_ORDERS = [
  {
    id: 'SLS-2041',
    customer: 'Pacific Retail Co.',
    product: 'Studio Wireless ANC (x12)',
    channel: 'B2B Portal',
    status: 'delivered' as const,
    amount: 2988,
    date: '2026-12-14',
  },
  {
    id: 'SLS-2042',
    customer: 'Kopi Studio Jakarta',
    product: 'Aluminum Risers (x20)',
    channel: 'Wholesale',
    status: 'shipped' as const,
    amount: 1780,
    date: '2026-12-13',
  },
  {
    id: 'SLS-2043',
    customer: 'Clara Hofstetter',
    product: 'Mechanical Keyboard 75%',
    channel: 'Direct Web',
    status: 'processing' as const,
    amount: 338,
    date: '2026-12-13',
  },
  {
    id: 'SLS-2044',
    customer: 'Vertex Labs Ltd',
    product: 'GaN 140W Charger (x15)',
    channel: 'Sales Rep',
    status: 'pending' as const,
    amount: 1425,
    date: '2026-12-12',
  },
  {
    id: 'SLS-2045',
    customer: 'Hokkaido Design Guild',
    product: 'Monitor Light Bar (x18)',
    channel: 'Wholesale',
    status: 'delivered' as const,
    amount: 1332,
    date: '2026-12-11',
  },
  {
    id: 'SLS-2046',
    customer: 'Nusa Fintech Group',
    product: '4K Continuity Webcam (x10)',
    channel: 'B2B Portal',
    status: 'shipped' as const,
    amount: 1790,
    date: '2026-12-10',
  },
  {
    id: 'SLS-2047',
    customer: 'Studio Nord Berlin',
    product: 'Transit Backpack 22L (x8)',
    channel: 'Direct Web',
    status: 'delivered' as const,
    amount: 1160,
    date: '2026-12-09',
  },
  {
    id: 'SLS-2048',
    customer: 'Brighton MedTech',
    product: 'Studio Wireless ANC (x24)',
    channel: 'Sales Rep',
    status: 'processing' as const,
    amount: 5976,
    date: '2026-12-08',
  },
  {
    id: 'SLS-2049',
    customer: 'Melbourne Co-Work',
    product: 'Merino Desk Mat (x30)',
    channel: 'Wholesale',
    status: 'delivered' as const,
    amount: 1620,
    date: '2026-12-06',
  },
  {
    id: 'SLS-2050',
    customer: 'Singa Cloud Pte',
    product: 'GaN 140W Charger (x12)',
    channel: 'B2B Portal',
    status: 'pending' as const,
    amount: 1140,
    date: '2026-12-05',
  },
]

export const CRM_LEADS_BY_SOURCE = [
  { name: 'Website', value: 420, fill: 'var(--chart-1)' },
  { name: 'Referral', value: 290, fill: 'var(--chart-2)' },
  { name: 'LinkedIn', value: 210, fill: 'var(--chart-3)' },
  { name: 'Ads', value: 140, fill: 'var(--chart-4)' },
]

export const CRM_PIPELINE_STAGES = [
  {
    label: 'Lead Qualified',
    valueLabel: '$480,000',
    percent: 100,
    sublabel: '42 deals',
  },
  {
    label: 'Discovery Call',
    valueLabel: '$342,000',
    percent: 71,
    sublabel: '28 deals',
  },
  {
    label: 'Proposal Sent',
    valueLabel: '$218,500',
    percent: 46,
    sublabel: '17 deals',
  },
  {
    label: 'Legal Review',
    valueLabel: '$146,000',
    percent: 30,
    sublabel: '9 deals',
  },
  {
    label: 'Closed Won',
    valueLabel: '$98,400',
    percent: 21,
    sublabel: '6 deals',
  },
]

export type CrmLeadStatus = 'New' | 'Qualified' | 'Proposal' | 'Won'

export const INITIAL_CRM_LEADS: {
  id: string
  company: string
  contact: string
  email: string
  owner: string
  source: 'Website' | 'Referral' | 'LinkedIn' | 'Ads'
  value: number
  status: CrmLeadStatus
  createdAt: string
}[] = [
  {
    id: 'LD-101',
    company: 'Northstar Logistics',
    contact: 'Bima Wijaya',
    email: 'bima@northstar.co.id',
    owner: 'Nadia Kusuma',
    source: 'Website',
    value: 42000,
    status: 'Proposal',
    createdAt: '2026-12-14',
  },
  {
    id: 'LD-102',
    company: 'Brighton MedTech',
    contact: 'Claire Evans',
    email: 'claire.evans@brighton.io',
    owner: 'Toby Belhome',
    source: 'Referral',
    value: 28500,
    status: 'Qualified',
    createdAt: '2026-12-13',
  },
  {
    id: 'LD-103',
    company: 'Surya Digital Retail',
    contact: 'Andi Wijanarko',
    email: 'andi@suryaretail.id',
    owner: 'Nadia Kusuma',
    source: 'LinkedIn',
    value: 64000,
    status: 'Won',
    createdAt: '2026-12-12',
  },
  {
    id: 'LD-104',
    company: 'Harborview Hospitality',
    contact: 'Liam Gallagher',
    email: 'liam@harborview.com',
    owner: 'Sofia Almeida',
    source: 'Ads',
    value: 19200,
    status: 'New',
    createdAt: '2026-12-11',
  },
  {
    id: 'LD-105',
    company: 'Kopi Atelier Roasters',
    contact: 'Putri Handayani',
    email: 'putri@kopiatelier.id',
    owner: 'Nadia Kusuma',
    source: 'Referral',
    value: 31500,
    status: 'Proposal',
    createdAt: '2026-12-10',
  },
  {
    id: 'LD-106',
    company: 'Nordic Fleet Systems',
    contact: 'Henrik Solberg',
    email: 'h.solberg@nordicfleet.no',
    owner: 'Toby Belhome',
    source: 'Website',
    value: 52000,
    status: 'Qualified',
    createdAt: '2026-12-09',
  },
  {
    id: 'LD-107',
    company: 'Pacific Timber Exports',
    contact: 'Grace Tan',
    email: 'grace@pacifictimber.sg',
    owner: 'Sofia Almeida',
    source: 'LinkedIn',
    value: 38900,
    status: 'Won',
    createdAt: '2026-12-08',
  },
  {
    id: 'LD-108',
    company: 'Cascadia Biotech',
    contact: 'Elena Rostova',
    email: 'elena@cascadiabio.com',
    owner: 'Toby Belhome',
    source: 'Website',
    value: 74000,
    status: 'Proposal',
    createdAt: '2026-12-07',
  },
  {
    id: 'LD-109',
    company: 'Metro Courier Group',
    contact: 'Farhan Malik',
    email: 'farhan@metrocourier.my',
    owner: 'Sofia Almeida',
    source: 'Ads',
    value: 22800,
    status: 'New',
    createdAt: '2026-12-06',
  },
  {
    id: 'LD-110',
    company: 'Alpen Cloud GmbH',
    contact: 'Lukas Weber',
    email: 'lukas@alpencloud.de',
    owner: 'Nadia Kusuma',
    source: 'Referral',
    value: 49500,
    status: 'Qualified',
    createdAt: '2026-12-05',
  },
]

export const CRM_TOP_REPS = [
  {
    name: 'Nadia Kusuma',
    deals: 14,
    quota: '$184,200',
    attainment: 92,
    avatar: '/images/avatars/avatar-8.jpg',
  },
  {
    name: 'Toby Belhome',
    deals: 11,
    quota: '$146,800',
    attainment: 84,
    avatar: '/images/avatars/avatar-6.jpg',
  },
  {
    name: 'Sofia Almeida',
    deals: 9,
    quota: '$121,400',
    attainment: 76,
    avatar: '/images/avatars/avatar-9.jpg',
  },
  {
    name: 'Jonas Park',
    deals: 7,
    quota: '$94,600',
    attainment: 64,
    avatar: '/images/avatars/avatar-7.jpg',
  },
  {
    name: 'Rina Santoso',
    deals: 6,
    quota: '$78,000',
    attainment: 52,
    avatar: '/images/avatars/avatar-10.jpg',
  },
]

export const HR_ATTENDANCE_SERIES = [
  { day: 'Mon', date: '2026-12-14', present: 138, remote: 32, leave: 6 },
  { day: 'Tue', date: '2026-12-15', present: 142, remote: 28, leave: 6 },
  { day: 'Wed', date: '2026-12-16', present: 135, remote: 35, leave: 6 },
  { day: 'Thu', date: '2026-12-17', present: 144, remote: 27, leave: 5 },
  { day: 'Fri', date: '2026-12-18', present: 118, remote: 51, leave: 7 },
]

export const HR_DEVICE_USAGE = [
  { label: 'macOS Workstation', valueLabel: '108 units', percent: 61 },
  { label: 'Windows ThinkPad', valueLabel: '44 units', percent: 25 },
  { label: 'Linux Ubuntu Laptop', valueLabel: '24 units', percent: 14 },
]

export const HR_DEPT_PERFORMANCE = [
  {
    label: 'Engineering',
    valueLabel: '94%',
    percent: 94,
    sublabel: '68 members',
  },
  {
    label: 'Product & Design',
    valueLabel: '91%',
    percent: 91,
    sublabel: '26 members',
  },
  {
    label: 'Revenue & Sales',
    valueLabel: '89%',
    percent: 89,
    sublabel: '46 members',
  },
  {
    label: 'Operations',
    valueLabel: '96%',
    percent: 96,
    sublabel: '36 members',
  },
]

export const HR_WORK_WEEK = [
  {
    short: '1Mo',
    day: 'Mon 14',
    agenda: [
      '09:30 AM · Sprint Kickoff All-Hands',
      '02:00 PM · Frontend Architecture Hiring Loop',
    ],
  },
  {
    short: '2Tu',
    day: 'Tue 15',
    agenda: [
      '10:00 AM · New Hire Benefits Orientation',
      '03:30 PM · Q1 Compensation Calibration',
    ],
  },
  {
    short: '3We',
    day: 'Wed 16',
    agenda: [
      '11:00 AM · Design Critique & Eng Sync',
      '04:00 PM · Security Compliance Refresher',
    ],
  },
  {
    short: '4Th',
    day: 'Thu 17',
    agenda: [
      '09:00 AM · People Partner Weekly Check-in',
      '01:30 PM · Annual Leave Rollover Review',
    ],
  },
  {
    short: '5Fr',
    day: 'Fri 18',
    agenda: ['10:30 AM · Product Demo Friday', '03:00 PM · Team Retro'],
  },
  {
    short: '6Sa',
    day: 'Sat 19',
    agenda: ['Maintenance window · On-call rotation standby'],
  },
  {
    short: '7Su',
    day: 'Sun 20',
    agenda: ['No scheduled all-hands meetings'],
  },
]

export const HR_NEXT_AGENDA = [
  {
    id: 'ag-1',
    title: 'Q1 Compensation Calibration',
    time: 'Today · 03:30 PM',
    room: 'Google Meet · 8 attendees',
  },
  {
    id: 'ag-2',
    title: 'Frontend Principal Panel',
    time: 'Tomorrow · 10:00 AM',
    room: 'Studio B / Meet · 4 panelists',
  },
]

export const HR_EMPLOYEES = [
  {
    id: 'EMP-01',
    name: 'Toby Belhome',
    email: 'toby@volum.dev',
    avatar: '/images/avatars/avatar-6.jpg',
    role: 'Staff Design Engineer',
    department: 'Product & Design',
    location: 'San Francisco',
    attendance: '99%',
    kpi: 97,
    lastCheckIn: '2026-12-15',
    status: 'active' as const,
  },
  {
    id: 'EMP-02',
    name: 'Nadia Kusuma',
    email: 'nadia@volum.dev',
    avatar: '/images/avatars/avatar-8.jpg',
    role: 'Account Executive Lead',
    department: 'Revenue & Sales',
    location: 'Jakarta',
    attendance: '97%',
    kpi: 95,
    lastCheckIn: '2026-12-14',
    status: 'active' as const,
  },
  {
    id: 'EMP-03',
    name: 'Sofia Almeida',
    email: 'sofia@volum.dev',
    avatar: '/images/avatars/avatar-9.jpg',
    role: 'Operations Strategist',
    department: 'Operations',
    location: 'Lisbon',
    attendance: '94%',
    kpi: 92,
    lastCheckIn: '2026-12-13',
    status: 'remote' as const,
  },
  {
    id: 'EMP-04',
    name: 'Jonas Park',
    email: 'jonas@volum.dev',
    avatar: '/images/avatars/avatar-7.jpg',
    role: 'Backend Platform Lead',
    department: 'Engineering',
    location: 'Singapore',
    attendance: '98%',
    kpi: 96,
    lastCheckIn: '2026-12-12',
    status: 'active' as const,
  },
  {
    id: 'EMP-05',
    name: 'Maya Lin',
    email: 'maya@volum.dev',
    avatar: '/images/avatars/avatar-2.jpg',
    role: 'Product Researcher',
    department: 'Product & Design',
    location: 'Remote',
    attendance: '92%',
    kpi: 90,
    lastCheckIn: '2026-12-11',
    status: 'leave' as const,
  },
  {
    id: 'EMP-06',
    name: 'Darius Vance',
    email: 'darius@volum.dev',
    avatar: '/images/avatars/avatar-1.jpg',
    role: 'Site Reliability Engineer',
    department: 'Engineering',
    location: 'Berlin',
    attendance: '96%',
    kpi: 93,
    lastCheckIn: '2026-12-10',
    status: 'active' as const,
  },
  {
    id: 'EMP-07',
    name: 'Rina Santoso',
    email: 'rina@volum.dev',
    avatar: '/images/avatars/avatar-10.jpg',
    role: 'Enterprise CSM',
    department: 'Revenue & Sales',
    location: 'Jakarta',
    attendance: '95%',
    kpi: 91,
    lastCheckIn: '2026-12-09',
    status: 'active' as const,
  },
  {
    id: 'EMP-08',
    name: 'Elena Rostova',
    email: 'elena@volum.dev',
    avatar: '/images/avatars/avatar-4.jpg',
    role: 'People Operations Partner',
    department: 'Operations',
    location: 'Remote',
    attendance: '99%',
    kpi: 98,
    lastCheckIn: '2026-12-08',
    status: 'remote' as const,
  },
  {
    id: 'EMP-09',
    name: 'Farhan Malik',
    email: 'farhan@volum.dev',
    avatar: '/images/avatars/avatar-3.jpg',
    role: 'Staff Data Engineer',
    department: 'Engineering',
    location: 'Kuala Lumpur',
    attendance: '93%',
    kpi: 89,
    lastCheckIn: '2026-12-07',
    status: 'remote' as const,
  },
  {
    id: 'EMP-10',
    name: 'Camille Laurent',
    email: 'camille@volum.dev',
    avatar: '/images/avatars/avatar-5.jpg',
    role: 'Design Systems Lead',
    department: 'Product & Design',
    location: 'Paris',
    attendance: '97%',
    kpi: 94,
    lastCheckIn: '2026-12-06',
    status: 'active' as const,
  },
]

export const FINANCE_EXPENSES_SERIES = [
  { month: 'Jul', budget: 48000, actual: 42100 },
  { month: 'Aug', budget: 48000, actual: 44600 },
  { month: 'Sep', budget: 52000, actual: 49200 },
  { month: 'Oct', budget: 52000, actual: 46800 },
  { month: 'Nov', budget: 56000, actual: 53900 },
  { month: 'Dec', budget: 60000, actual: 51400 },
]

export const FINANCE_SPENDING_PIE = [
  { name: 'Payroll', value: 28400, fill: 'var(--chart-1)' },
  { name: 'Cloud & Infra', value: 8900, fill: 'var(--chart-2)' },
  { name: 'Marketing', value: 9400, fill: 'var(--chart-3)' },
  { name: 'Operations', value: 4700, fill: 'var(--chart-4)' },
]

export const FINANCE_INCOME_SOURCES = [
  { label: 'SaaS Subscriptions', valueLabel: '$128,400', percent: 100 },
  { label: 'Enterprise Contracts', valueLabel: '$64,200', percent: 50 },
  { label: 'Implementation Fees', valueLabel: '$24,900', percent: 19 },
  { label: 'Partner Royalties', valueLabel: '$11,800', percent: 9 },
]

export const FINANCE_SAVING_GOALS_SERIES = [
  { label: 'Jul', saved: 38000 },
  { label: 'Aug', saved: 44500 },
  { label: 'Sep', saved: 51200 },
  { label: 'Oct', saved: 58900 },
  { label: 'Nov', saved: 65000 },
  { label: 'Dec', saved: 72500 },
]

export const FINANCE_LEDGER_TRANSACTIONS = [
  {
    id: 'FIN-401',
    label: 'AWS Infrastructure',
    category: 'Cloud & Infra',
    date: '2026-12-14',
    status: 'settled' as const,
    amount: '-$4,210',
  },
  {
    id: 'FIN-402',
    label: 'Enterprise Annual Renewal',
    category: 'SaaS Subscriptions',
    date: '2026-12-13',
    status: 'settled' as const,
    amount: '+$28,500',
  },
  {
    id: 'FIN-403',
    label: 'Payroll Tax Clearing',
    category: 'Payroll',
    date: '2026-12-12',
    status: 'processing' as const,
    amount: '-$9,180',
  },
  {
    id: 'FIN-404',
    label: 'Cloudflare Enterprise Plan',
    category: 'Cloud & Infra',
    date: '2026-12-11',
    status: 'settled' as const,
    amount: '-$1,450',
  },
  {
    id: 'FIN-405',
    label: 'Partner Co-Marketing Payout',
    category: 'Marketing',
    date: '2026-12-10',
    status: 'settled' as const,
    amount: '-$3,420',
  },
  {
    id: 'FIN-406',
    label: 'Annual Support Retainer',
    category: 'Enterprise Contracts',
    date: '2026-12-09',
    status: 'settled' as const,
    amount: '+$14,000',
  },
]
