export const PM_TIMEFRAME_SERIES: Record<
  '3m' | '30d' | '7d',
  { label: string; completed: number; started: number }[]
> = {
  '3m': [
    { label: 'Sep 3', completed: 2800, started: 1650 },
    { label: 'Sep 11', completed: 3120, started: 1840 },
    { label: 'Sep 20', completed: 2940, started: 1710 },
    { label: 'Oct 8', completed: 3480, started: 2050 },
    { label: 'Oct 25', completed: 3920, started: 2290 },
    { label: 'Nov 12', completed: 4210, started: 2420 },
    { label: 'Nov 24', completed: 3825, started: 2286 },
  ],
  '30d': [
    { label: 'Week 1', completed: 5800, started: 3420 },
    { label: 'Week 2', completed: 6240, started: 3680 },
    { label: 'Week 3', completed: 5910, started: 3510 },
    { label: 'Week 4', completed: 6345, started: 3636 },
  ],
  '7d': [
    { label: 'Mon', completed: 820, started: 490 },
    { label: 'Tue', completed: 940, started: 540 },
    { label: 'Wed', completed: 880, started: 510 },
    { label: 'Thu', completed: 1020, started: 615 },
    { label: 'Fri', completed: 980, started: 590 },
  ],
}

export const PM_ACHIEVEMENT_BY_YEAR = [
  { year: '2026', count: 57, pct: 100 },
  { year: '2025', count: 29, pct: 52 },
  { year: '2024', count: 35, pct: 64 },
  { year: '2023', count: 41, pct: 74 },
]

export const PM_EFFICIENCY_MONTHS = [
  { month: 'January', visitors: 186, pct: '17%', dot: 'bg-foreground' },
  { month: 'February', visitors: 305, pct: '27%', dot: 'bg-foreground/75' },
  { month: 'March', visitors: 237, pct: '21%', dot: 'bg-foreground/50' },
  { month: 'April', visitors: 173, pct: '16%', dot: 'bg-foreground/30' },
  { month: 'May', visitors: 209, pct: '19%', dot: 'bg-foreground/15' },
]

export const PM_TEAM = [
  {
    name: 'Toby Belhome',
    role: 'Project Lead',
    allocation: '100%',
    avatar: '/images/avatars/avatar-6.jpg',
  },
  {
    name: 'Nadia Kusuma',
    role: 'Primary Contact',
    allocation: 'Client',
    avatar: '/images/avatars/avatar-8.jpg',
  },
  {
    name: 'Jonas Park',
    role: 'Systems Architect',
    allocation: '95%',
    avatar: '/images/avatars/avatar-7.jpg',
  },
  {
    name: 'Sofia Almeida',
    role: 'QA Director',
    allocation: '80%',
    avatar: '/images/avatars/avatar-9.jpg',
  },
]

export const PM_TEAM_AVATARS = [
  '/images/avatars/avatar-1.jpg',
  '/images/avatars/avatar-2.jpg',
  '/images/avatars/avatar-3.jpg',
  '/images/avatars/avatar-4.jpg',
  '/images/avatars/avatar-5.jpg',
]

export const INITIAL_PM_REMINDERS = [
  {
    id: 'rem-1',
    title: 'Create a design training guide for new hires',
    priority: 'Low Priority',
    time: 'Today, 12:30',
    tag: 'Design Education',
    tone: 'bg-emerald-500',
    done: false,
  },
  {
    id: 'rem-2',
    title: 'Have a sprint sync with the design engineering team',
    priority: 'Medium Priority',
    time: 'Today, 15:00',
    tag: 'Meeting',
    tone: 'bg-amber-500',
    done: false,
  },
  {
    id: 'rem-3',
    title: 'Respond to enterprise customer rollout emails',
    priority: 'High Priority',
    time: 'Tomorrow, 09:30',
    tag: 'Customer Support',
    tone: 'bg-rose-500',
    done: false,
  },
  {
    id: 'rem-4',
    title: 'Review the Q4 project budget with finance',
    priority: 'Medium Priority',
    time: 'Thu, 11:00',
    tag: 'Planning',
    tone: 'bg-amber-500',
    done: false,
  },
  {
    id: 'rem-5',
    title: 'Share sprint retrospective notes with stakeholders',
    priority: 'Low Priority',
    time: 'Fri, 15:00',
    tag: 'Team',
    tone: 'bg-emerald-500',
    done: false,
  },
]

export type PmStatus = 'active' | 'pending' | 'completed' | 'cancelled'

export type PmProjectItem = {
  id: string
  name: string
  client: string
  clientAvatar: string
  category: string
  lead: string
  startDate: string
  due: string
  timeLeft: string
  progress: number
  tasksDone: number
  tasksTotal: number
  budget: string
  budgetNumeric: number
  teamAvatars: string[]
  status: PmStatus
  description: string
}

export const INITIAL_PM_PROJECTS: PmProjectItem[] = [
  {
    id: 'PRJ-001',
    name: 'Checkout V3 Redesign',
    client: 'Kevin Heal',
    clientAvatar: '/images/avatars/avatar-1.jpg',
    category: 'UI/UX Design',
    lead: 'Toby Belhome',
    startDate: 'Sep 17, 2026',
    due: 'Dec 28, 2026',
    timeLeft: '1 week left',
    progress: 78,
    tasksDone: 18,
    tasksTotal: 24,
    budget: '$48,000',
    budgetNumeric: 48000,
    teamAvatars: [
      '/images/avatars/avatar-6.jpg',
      '/images/avatars/avatar-7.jpg',
      '/images/avatars/avatar-8.jpg',
    ],
    status: 'active',
    description:
      'Streamline single-page storefront checkout conversion with express wallets and localized address validation.',
  },
  {
    id: 'PRJ-002',
    name: 'Mobile App Development',
    client: 'Sarah Johnson',
    clientAvatar: '/images/avatars/avatar-2.jpg',
    category: 'Prototyping',
    lead: 'Jonas Park',
    startDate: 'Oct 4, 2026',
    due: 'Feb 15, 2027',
    timeLeft: '2 weeks left',
    progress: 36,
    tasksDone: 9,
    tasksTotal: 25,
    budget: '$35,000',
    budgetNumeric: 35000,
    teamAvatars: [
      '/images/avatars/avatar-7.jpg',
      '/images/avatars/avatar-9.jpg',
    ],
    status: 'active',
    description:
      'Cross-platform warehouse picker companion with barcode camera scanning and offline sync queue.',
  },
  {
    id: 'PRJ-003',
    name: 'Brand Identity System',
    client: 'Michael Chen',
    clientAvatar: '/images/avatars/avatar-3.jpg',
    category: 'UI/UX Design',
    lead: 'Nadia Kusuma',
    startDate: 'Jul 13, 2026',
    due: 'Sep 22, 2026',
    timeLeft: 'Completed',
    progress: 100,
    tasksDone: 22,
    tasksTotal: 22,
    budget: '$18,500',
    budgetNumeric: 18500,
    teamAvatars: [
      '/images/avatars/avatar-8.jpg',
      '/images/avatars/avatar-6.jpg',
      '/images/avatars/avatar-5.jpg',
    ],
    status: 'completed',
    description:
      'Unified typography scale, icon kit, and Figma semantic variable library delivered to marketing.',
  },
  {
    id: 'PRJ-004',
    name: 'E-commerce Platform',
    client: 'Emily Rodriguez',
    clientAvatar: '/images/avatars/avatar-4.jpg',
    category: 'Web Development',
    lead: 'Sofia Almeida',
    startDate: 'Sep 7, 2026',
    due: 'Jan 10, 2027',
    timeLeft: '3 weeks left',
    progress: 48,
    tasksDone: 12,
    tasksTotal: 25,
    budget: '$42,000',
    budgetNumeric: 42000,
    teamAvatars: [
      '/images/avatars/avatar-9.jpg',
      '/images/avatars/avatar-1.jpg',
      '/images/avatars/avatar-2.jpg',
    ],
    status: 'active',
    description:
      'Headless Hydrogen commerce storefront upgrade with multi-currency pricing and warehouse routing.',
  },
  {
    id: 'PRJ-005',
    name: 'SEO Content Engine',
    client: 'David Wilson',
    clientAvatar: '/images/avatars/avatar-5.jpg',
    category: 'Growth Engine',
    lead: 'Darius Vance',
    startDate: 'Oct 18, 2026',
    due: 'Dec 30, 2026',
    timeLeft: '2 weeks left',
    progress: 64,
    tasksDone: 16,
    tasksTotal: 25,
    budget: '$24,000',
    budgetNumeric: 24000,
    teamAvatars: [
      '/images/avatars/avatar-3.jpg',
      '/images/avatars/avatar-4.jpg',
    ],
    status: 'pending',
    description:
      'Quadruple organic commercial landing traffic via 24 technical long-form guides and cluster links.',
  },
  {
    id: 'PRJ-006',
    name: 'Unified Telemetry Pipeline',
    client: 'Jessica Lee',
    clientAvatar: '/images/avatars/avatar-10.jpg',
    category: 'Prototyping',
    lead: 'Rina Santoso',
    startDate: 'Sep 22, 2026',
    due: 'Mar 22, 2027',
    timeLeft: '6 weeks left',
    progress: 25,
    tasksDone: 6,
    tasksTotal: 24,
    budget: '$28,000',
    budgetNumeric: 28000,
    teamAvatars: [
      '/images/avatars/avatar-6.jpg',
      '/images/avatars/avatar-10.jpg',
    ],
    status: 'active',
    description:
      'OpenTelemetry distributed tracing and error-budget alerting across edge Workers.',
  },
  {
    id: 'PRJ-007',
    name: 'Partner Affiliate Portal',
    client: 'Bima Wijaya',
    clientAvatar: '/images/avatars/avatar-11.jpg',
    category: 'UI/UX Design',
    lead: 'Nadia Kusuma',
    startDate: 'Oct 13, 2026',
    due: 'Jan 30, 2027',
    timeLeft: '4 weeks left',
    progress: 82,
    tasksDone: 18,
    tasksTotal: 22,
    budget: '$34,000',
    budgetNumeric: 34000,
    teamAvatars: [
      '/images/avatars/avatar-8.jpg',
      '/images/avatars/avatar-11.jpg',
      '/images/avatars/avatar-7.jpg',
    ],
    status: 'active',
    description:
      'Self-serve partner attribution links, real-time payout reconciliation, and campaign assets.',
  },
  {
    id: 'PRJ-008',
    name: 'HR Onboarding Portal',
    client: 'Claire Evans',
    clientAvatar: '/images/avatars/avatar-12.jpg',
    category: 'UI/UX Design',
    lead: 'Elena Rostova',
    startDate: 'Aug 3, 2026',
    due: 'Oct 31, 2026',
    timeLeft: '1 week left',
    progress: 91,
    tasksDone: 20,
    tasksTotal: 22,
    budget: '$27,500',
    budgetNumeric: 27500,
    teamAvatars: [
      '/images/avatars/avatar-12.jpg',
      '/images/avatars/avatar-2.jpg',
    ],
    status: 'completed',
    description:
      'Automated new-hire equipment provisioning, compliance docs, and 30-60-90 day check-ins.',
  },
  {
    id: 'PRJ-009',
    name: 'Legacy CRM Migration',
    client: 'Henrik Solberg',
    clientAvatar: '/images/avatars/avatar-13.jpg',
    category: 'Engineering',
    lead: 'Jonas Park',
    startDate: 'Sep 12, 2026',
    due: 'Nov 30, 2026',
    timeLeft: 'On hold',
    progress: 18,
    tasksDone: 4,
    tasksTotal: 22,
    budget: '$14,000',
    budgetNumeric: 14000,
    teamAvatars: ['/images/avatars/avatar-13.jpg'],
    status: 'cancelled',
    description:
      'Historical contact export deferred pending multi-region warehouse schema consolidation.',
  },
  {
    id: 'PRJ-010',
    name: 'Banking Web Portal',
    client: 'Grace Tan',
    clientAvatar: '/images/avatars/avatar-14.jpg',
    category: 'Web Development',
    lead: 'Toby Belhome',
    startDate: 'Aug 22, 2026',
    due: 'Jan 18, 2027',
    timeLeft: '3 weeks left',
    progress: 56,
    tasksDone: 14,
    tasksTotal: 25,
    budget: '$55,000',
    budgetNumeric: 55000,
    teamAvatars: [
      '/images/avatars/avatar-14.jpg',
      '/images/avatars/avatar-6.jpg',
      '/images/avatars/avatar-9.jpg',
    ],
    status: 'pending',
    description:
      'Multi-currency treasury approval workflows with FX quote lock and audit logs.',
  },
]
