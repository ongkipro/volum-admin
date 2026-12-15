export type KanbanPriority = 'low' | 'medium' | 'high'

export type KanbanItem = {
  id: string
  columnId: string
  title: string
  description: string
  assignees: string[]
  priority: KanbanPriority
  due: string
  subtasks: { id: string; label: string; done: boolean }[]
  attachments: { id: string; name: string; size: string }[]
  comments: { id: string; author: string; time: string; text: string }[]
}

export const INITIAL_KANBAN_COLUMNS = [
  { id: 'backlog', title: 'Backlog' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
]

export const INITIAL_KANBAN_ITEMS: KanbanItem[] = [
  {
    id: 'KB-101',
    columnId: 'backlog',
    title: 'Integrate Stripe payment gateway',
    description:
      'Set up and configure Stripe API for handling credit card transactions.',
    assignees: ['Emma Johnson', 'Daniel Smith'],
    priority: 'high',
    due: 'Dec 21',
    subtasks: [
      {
        id: 'st-101-1',
        label: 'Create Stripe account and API keys',
        done: true,
      },
      {
        id: 'st-101-2',
        label: 'Implement checkout session endpoint',
        done: false,
      },
      { id: 'st-101-3', label: 'Handle webhook events', done: false },
    ],
    attachments: [
      { id: 'at-101-1', name: 'payment-flow-diagram.png', size: '840 KB' },
      { id: 'at-101-2', name: 'stripe-integration-notes.pdf', size: '1.1 MB' },
    ],
    comments: [
      {
        id: 'cm-101-1',
        author: 'Daniel Smith',
        time: 'Nov 19, 2026 at 4:02 PM',
        text: 'Test keys are in the shared vault. Webhook signing secret rotates weekly.',
      },
      {
        id: 'cm-101-2',
        author: 'Emma Johnson',
        time: 'Nov 20, 2026 at 10:12 AM',
        text: 'Thanks! Starting with the checkout session endpoint today.',
      },
    ],
  },
  {
    id: 'KB-102',
    columnId: 'backlog',
    title: 'Redesign marketing homepage',
    description:
      'Update the homepage with the new brand colors, typography, and hero section.',
    assignees: ['Lucas Brown', 'Sophia Reyes'],
    priority: 'medium',
    due: 'Dec 26',
    subtasks: [
      { id: 'st-102-1', label: 'Approve hero copy variations', done: false },
      { id: 'st-102-2', label: 'Ship responsive grid tokens', done: false },
    ],
    attachments: [{ id: 'at-102-1', name: 'homepage-v3.fig', size: '4.2 MB' }],
    comments: [
      {
        id: 'cm-102-1',
        author: 'Sophia Reyes',
        time: 'Dec 08, 2026 at 2:15 PM',
        text: 'Desktop hero contrast verified at 4.9:1.',
      },
    ],
  },
  {
    id: 'KB-103',
    columnId: 'backlog',
    title: 'Set up automated backups',
    description: 'Implement daily database backups with secure cloud storage.',
    assignees: ['Noah Taylor', 'Mia Williams'],
    priority: 'low',
    due: 'Dec 29',
    subtasks: [
      { id: 'st-103-1', label: 'Provision R2 snapshot bucket', done: true },
      { id: 'st-103-2', label: 'Configure nightly retention job', done: false },
      { id: 'st-103-3', label: 'Run restore drill verification', done: false },
    ],
    attachments: [],
    comments: [
      {
        id: 'cm-103-1',
        author: 'Noah Taylor',
        time: 'Dec 10, 2026 at 9:30 AM',
        text: 'Bucket lifecycle policy active.',
      },
      {
        id: 'cm-103-2',
        author: 'Mia Williams',
        time: 'Dec 10, 2026 at 11:05 AM',
        text: 'Adding SNS alert hook on failure.',
      },
      {
        id: 'cm-103-3',
        author: 'Noah Taylor',
        time: 'Dec 11, 2026 at 3:40 PM',
        text: 'Restore checklist drafted in docs.',
      },
    ],
  },
  {
    id: 'KB-104',
    columnId: 'backlog',
    title: 'Implement blog search functionality',
    description: 'Add a search bar to filter blog posts by title and tags.',
    assignees: ['Jack Lewis', 'Olivia Davis'],
    priority: 'medium',
    due: 'Dec 30',
    subtasks: [
      { id: 'st-104-1', label: 'Index article titles and slugs', done: false },
      { id: 'st-104-2', label: 'Add keyboard shortcut focus', done: false },
    ],
    attachments: [{ id: 'at-104-1', name: 'search-spec.md', size: '18 KB' }],
    comments: [],
  },
  {
    id: 'KB-105',
    columnId: 'in-progress',
    title: 'Dark mode toggle implementation',
    description:
      'Allow users to switch between light and dark themes in settings.',
    assignees: ['Henry Turner', 'Emma Johnson'],
    priority: 'high',
    due: 'Dec 19',
    subtasks: [
      { id: 'st-105-1', label: 'Sync cookie persistence layer', done: true },
      {
        id: 'st-105-2',
        label: 'Verify chart tokens in dark mode',
        done: false,
      },
      {
        id: 'st-105-3',
        label: 'Audit sidebar active hover state',
        done: false,
      },
    ],
    attachments: [{ id: 'at-105-1', name: 'theme-tokens.json', size: '64 KB' }],
    comments: [
      {
        id: 'cm-105-1',
        author: 'Henry Turner',
        time: 'Dec 12, 2026 at 1:10 PM',
        text: 'CSS tokens updated across all 18 presets.',
      },
      {
        id: 'cm-105-2',
        author: 'Emma Johnson',
        time: 'Dec 12, 2026 at 4:25 PM',
        text: 'Reviewing mobile header contrast tonight.',
      },
    ],
  },
  {
    id: 'KB-106',
    columnId: 'in-progress',
    title: 'Database schema refactoring',
    description:
      'Normalize tables and improve query performance for large datasets.',
    assignees: ['Daniel Smith', 'Isabella Nguyen'],
    priority: 'medium',
    due: 'Dec 20',
    subtasks: [
      { id: 'st-106-1', label: 'Add composite tenant indexes', done: true },
      { id: 'st-106-2', label: 'Migrate order item foreign keys', done: true },
      { id: 'st-106-3', label: 'Benchmark p95 query plan', done: false },
    ],
    attachments: [
      { id: 'at-106-1', name: 'migration-plan.sql', size: '42 KB' },
      { id: 'at-106-2', name: 'explain-analyze.txt', size: '29 KB' },
    ],
    comments: [
      {
        id: 'cm-106-1',
        author: 'Isabella Nguyen',
        time: 'Dec 13, 2026 at 10:15 AM',
        text: 'Index scan cut latency from 140ms to 11ms.',
      },
    ],
  },
  {
    id: 'KB-107',
    columnId: 'in-progress',
    title: 'Accessibility improvements',
    description:
      'Ensure the platform meets WCAG 2.1 AA accessibility standards.',
    assignees: ['Ava Robertson', 'Liam Martinez'],
    priority: 'low',
    due: 'Dec 23',
    subtasks: [
      {
        id: 'st-107-1',
        label: 'Add DialogDescription to overlays',
        done: true,
      },
      { id: 'st-107-2', label: 'Audit keyboard trap order', done: false },
    ],
    attachments: [{ id: 'at-107-1', name: 'wcag-audit.csv', size: '24 KB' }],
    comments: [
      {
        id: 'cm-107-1',
        author: 'Ava Robertson',
        time: 'Dec 14, 2026 at 11:45 AM',
        text: 'Focus rings now visible on all icon buttons.',
      },
    ],
  },
  {
    id: 'KB-108',
    columnId: 'done',
    title: 'Set up CI/CD pipeline',
    description: 'Automate deployment process using GitHub Actions and Vercel.',
    assignees: ['Ella Moore', 'Ethan Clark'],
    priority: 'high',
    due: 'Dec 13',
    subtasks: [
      { id: 'st-108-1', label: 'Configure Vitest browser gate', done: true },
      { id: 'st-108-2', label: 'Add preview artifact checks', done: true },
    ],
    attachments: [{ id: 'at-108-1', name: 'ci-workflow.yml', size: '12 KB' }],
    comments: [
      {
        id: 'cm-108-1',
        author: 'Ella Moore',
        time: 'Dec 13, 2026 at 9:00 AM',
        text: 'Workflow green across lint, knip, and Chromium checks.',
      },
      {
        id: 'cm-108-2',
        author: 'Ethan Clark',
        time: 'Dec 13, 2026 at 9:20 AM',
        text: 'Merged preview checks cleanly.',
      },
    ],
  },
  {
    id: 'KB-109',
    columnId: 'done',
    title: 'Initial project setup',
    description:
      'Create project structure, install dependencies, and configure ESLint/Prettier.',
    assignees: ['Grace Reed', 'Daniel Smith'],
    priority: 'medium',
    due: 'Dec 11',
    subtasks: [
      { id: 'st-109-1', label: 'Initialize workspace monorepo', done: true },
      { id: 'st-109-2', label: 'Wire Prettier and ESLint rules', done: true },
    ],
    attachments: [],
    comments: [
      {
        id: 'cm-109-1',
        author: 'Grace Reed',
        time: 'Dec 11, 2026 at 5:00 PM',
        text: 'Starter repository baseline complete.',
      },
    ],
  },
]

export type NoteLabelColor =
  | 'pink'
  | 'purple'
  | 'emerald'
  | 'sky'
  | 'teal'
  | 'orange'
  | 'blue'

export type NoteLabelDef = {
  name: string
  color: NoteLabelColor
}

export const INITIAL_NOTE_LABELS: NoteLabelDef[] = [
  { name: 'Family', color: 'pink' },
  { name: 'Tasks', color: 'purple' },
  { name: 'Personal', color: 'emerald' },
  { name: 'Meetings', color: 'sky' },
  { name: 'Shopping', color: 'teal' },
  { name: 'Planning', color: 'orange' },
  { name: 'Travel', color: 'blue' },
]

export type NoteItem = {
  id: string
  title: string
  body: string
  labels: string[]
  coverKey?: 'laptop' | 'vr'
  uploadedCover?: string
  pinned: boolean
  archived: boolean
  checklist: { id: string; text: string; done: boolean }[]
}

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'New laptop setup',
    body: 'Install the dev tools, sync dotfiles and move the photo library over before Friday.',
    labels: ['Personal'],
    coverKey: 'laptop',
    pinned: false,
    archived: false,
    checklist: [],
  },
  {
    id: 'note-2',
    title: 'Weekly grocery list',
    body: '',
    labels: ['Personal', 'Shopping'],
    pinned: false,
    archived: false,
    checklist: [
      { id: 'nc-2-1', text: 'Organic vegetables', done: true },
      { id: 'nc-2-2', text: 'Whole grain bread', done: true },
      { id: 'nc-2-3', text: 'Greek yogurt', done: false },
      { id: 'nc-2-4', text: 'Fresh fruits', done: false },
      { id: 'nc-2-5', text: 'Chicken breast', done: false },
      { id: 'nc-2-6', text: 'Quinoa', done: true },
      { id: 'nc-2-7', text: 'Almond milk', done: false },
    ],
  },
  {
    id: 'note-3',
    title: 'Project milestones',
    body: 'Q1 Goals:\n- Launch beta version\n- Gather user feedback\n- Implement core features\n- Performance optimization\n- Security audit\n- Documentation update',
    labels: ['Tasks'],
    pinned: false,
    archived: false,
    checklist: [],
  },
  {
    id: 'note-4',
    title: 'VR game night',
    body: 'Friday at 8 PM. Charge both headsets and the controllers, and pick two co-op games.',
    labels: ['Family', 'Planning'],
    coverKey: 'vr',
    pinned: false,
    archived: false,
    checklist: [],
  },
  {
    id: 'note-5',
    title: 'Home renovation tasks',
    body: '',
    labels: ['Tasks'],
    pinned: false,
    archived: false,
    checklist: [
      { id: 'nc-5-1', text: 'Paint living room', done: false },
      { id: 'nc-5-2', text: 'Replace kitchen faucet', done: true },
      { id: 'nc-5-3', text: 'Fix bathroom tiles', done: false },
      { id: 'nc-5-4', text: 'Install new light fixtures', done: false },
    ],
  },
]

export type MailFolder =
  | 'inbox'
  | 'drafts'
  | 'sent'
  | 'junk'
  | 'trash'
  | 'archive'
  | 'snoozed'

export type MailCategory =
  | 'social'
  | 'updates'
  | 'forums'
  | 'shopping'
  | 'promotions'

type MailAccount = {
  id: string
  label: string
  email: string
}

export const MAIL_ACCOUNTS: MailAccount[] = [
  { id: 'acc-1', label: 'Volum Admin', email: 'demo@volum.dev' },
  { id: 'acc-2', label: 'Operations Desk', email: 'ops@volum.dev' },
  { id: 'acc-3', label: 'Billing Desk', email: 'billing@volum.dev' },
]

export type MailReply = {
  id: string
  author: string
  time: string
  body: string
  mode: 'reply' | 'reply-all'
}

export type MailMessage = {
  id: string
  accountId: string
  folder: MailFolder
  category?: MailCategory
  from: string
  email: string
  subject: string
  preview: string
  body: string
  time: string
  fullDate: string
  unread: boolean
  starred: boolean
  muted?: boolean
  labels: string[]
  replies?: MailReply[]
}

export const INITIAL_MAIL_MESSAGES: MailMessage[] = [
  {
    id: 'mail-1',
    accountId: 'acc-1',
    folder: 'inbox',
    category: 'updates',
    from: 'Nadia Kusuma',
    email: 'nadia@volum.dev',
    subject: 'Updated Q4 Affiliate Commission Tiers',
    preview:
      'Attached the revised partner split schedule for Pro SaaS campaigns and seasonal volume rebates...',
    body: 'Hi team,\n\nI have updated the Q4 affiliate commission tiers for recurring SaaS referrals. Please review the breakdown in Affiliate -> Campaigns and let me know if any rate threshold needs adjusting before Friday.\n\nBest regards,\nNadia',
    time: '10:42 AM',
    fullDate: 'Dec 15, 2026, 10:42 AM',
    unread: true,
    starred: true,
    muted: false,
    labels: ['work', 'important'],
  },
  {
    id: 'mail-2',
    accountId: 'acc-1',
    folder: 'inbox',
    category: 'updates',
    from: 'Jonas Park',
    email: 'jonas@volum.dev',
    subject: 'Playwright CI Runner Upgraded to Chromium 133',
    preview:
      'Browser suite runtime dropped from 48s to 24s with local binary caching and full accessibility checks...',
    body: 'Hello,\n\nCI now runs the Vitest browser suite against cached Chromium with full landmark and modal accessibility assertions enabled. Zero flaky retries across the last 20 builds.\n\nCheers,\nJonas',
    time: 'Yesterday',
    fullDate: 'Dec 14, 2026, 4:15 PM',
    unread: true,
    starred: false,
    muted: false,
    labels: ['work'],
  },
  {
    id: 'mail-3',
    accountId: 'acc-1',
    folder: 'inbox',
    category: 'forums',
    from: 'William Smith',
    email: 'williamsmith@volum.dev',
    subject: 'Meeting Tomorrow: Onboarding Design Crit',
    preview:
      'Let us align on the tri-pane workspace tokens, dark contrast ratios, and mobile gesture ergonomics...',
    body: "Hi, let's have a meeting tomorrow to discuss the workspace refinements. I've been reviewing the dashboard layout details and have some ideas I'd like to share.\n\nPlease come prepared with any questions or insights you may have. Looking forward to our session!\n\nBest regards,\nWilliam",
    time: 'Yesterday',
    fullDate: 'Dec 14, 2026, 9:00 AM',
    unread: true,
    starred: false,
    muted: false,
    labels: ['meeting', 'work', 'important'],
  },
  {
    id: 'mail-4',
    accountId: 'acc-1',
    folder: 'inbox',
    category: 'updates',
    from: 'Emily Davis',
    email: 'emily.davis@volum.dev',
    subject: 'Re: Question about Q1 Infrastructure Budget',
    preview:
      'I reviewed the edge worker and database projection sheet and found a few ways to optimize monthly spend...',
    body: 'Hi,\n\nI have reviewed the Q1 infrastructure budget sheet and highlighted three allocation rows where reserved compute cuts cost without compromising availability.\n\nThanks,\nEmily',
    time: 'Dec 14',
    fullDate: 'Dec 14, 2026, 8:20 AM',
    unread: true,
    starred: false,
    muted: false,
    labels: ['work', 'budget'],
  },
  {
    id: 'mail-5',
    accountId: 'acc-1',
    folder: 'inbox',
    category: 'shopping',
    from: 'Stripe Treasury',
    email: 'notifications@stripe.example.com',
    subject: 'EUR Treasury Settlement Dispatched ($18,420.50)',
    preview:
      'Batch #408 has cleared ACH clearing checks and settled cleanly into Operating Vault ••4829...',
    body: 'Your automated settlement Batch #408 ($18,420.50 USD equivalent) has been deposited into Operating Vault ••4829. Reconciliation entries are visible in Payment -> Transactions.',
    time: 'Dec 13',
    fullDate: 'Dec 13, 2026, 6:05 PM',
    unread: false,
    starred: false,
    muted: false,
    labels: ['work'],
  },
  {
    id: 'mail-6',
    accountId: 'acc-1',
    folder: 'inbox',
    category: 'social',
    from: 'Bob Johnson',
    email: 'bob.johnson@volum.dev',
    subject: 'Weekend Team Hike & Coffee Meetup',
    preview:
      'Any plans for Saturday morning? Several studio folks are meeting at 7 AM for a trail walk and espresso...',
    body: "Hey everyone,\n\nWe're organizing a casual Saturday morning hike followed by coffee downtown. Reply if you'd like us to save you a spot!\n\nBest,\nBob",
    time: 'Dec 12',
    fullDate: 'Dec 12, 2026, 5:30 PM',
    unread: false,
    starred: false,
    muted: false,
    labels: ['personal'],
  },
  {
    id: 'mail-7',
    accountId: 'acc-1',
    folder: 'drafts',
    category: 'updates',
    from: 'You (Draft)',
    email: 'finance@volum.dev',
    subject: 'Partner Payout Schedule — December Cut-off',
    preview:
      'Draft reminder covering December invoice submission deadlines for SEA and EU affiliate partners...',
    body: 'Hi partners,\n\nJust a quick reminder that December payout approvals close on Dec 28 at 5:00 PM WIB. Ensure bank details are verified ahead of time.',
    time: 'Dec 15',
    fullDate: 'Dec 15, 2026, 9:10 AM',
    unread: false,
    starred: false,
    muted: false,
    labels: ['work', 'budget'],
  },
  {
    id: 'mail-8',
    accountId: 'acc-1',
    folder: 'sent',
    category: 'updates',
    from: 'You',
    email: 'webhook-team@volum.dev',
    subject: 'Re: Warehouse Webhook Idempotency Spec',
    preview:
      'Confirmed we key every event on x-idempotency-key before DB write so duplicate deliveries stay atomic...',
    body: 'Confirmed — we deduplicate every inbound dispatch webhook cleanly using the x-idempotency-key header before opening the write transaction.',
    time: 'Dec 12',
    fullDate: 'Dec 12, 2026, 3:45 PM',
    unread: false,
    starred: false,
    muted: false,
    labels: ['work'],
  },
  {
    id: 'mail-9',
    accountId: 'acc-1',
    folder: 'sent',
    category: 'forums',
    from: 'You',
    email: 'design@volum.dev',
    subject: 'Q1 Theme Preset Audit Sign-off',
    preview:
      'All 18 OKLCH color presets and chart ramps passed contrast verification in both light and dark modes...',
    body: 'Team,\n\nAll 18 theme presets and Recharts color ramps passed our latest accessibility and visual audit across desktop and mobile viewports.',
    time: 'Dec 11',
    fullDate: 'Dec 11, 2026, 2:10 PM',
    unread: false,
    starred: true,
    muted: false,
    labels: ['work', 'important'],
  },
  {
    id: 'mail-10',
    accountId: 'acc-1',
    folder: 'junk',
    category: 'promotions',
    from: 'CloudPromo Deals',
    email: 'promo@mailer.example.net',
    subject: '90% Off Unverified Dedicated GPUs Today Only',
    preview:
      'Claim promotional cluster credits before midnight using your workspace voucher...',
    body: 'Unsubscribe link omitted in demo sandbox. Promotional blast filtered automatically into Junk.',
    time: 'Dec 10',
    fullDate: 'Dec 10, 2026, 11:00 PM',
    unread: false,
    starred: false,
    muted: true,
    labels: ['personal'],
  },
  {
    id: 'mail-11',
    accountId: 'acc-1',
    folder: 'trash',
    category: 'updates',
    from: 'Staging Monitor',
    email: 'alerts@staging.volum.dev',
    subject: 'Deprecated Staging Webhook Test Alert',
    preview:
      'Routine canary health check completed after scheduled maintenance window...',
    body: 'Scheduled sandbox maintenance window completed cleanly with zero dropped events.',
    time: 'Dec 9',
    fullDate: 'Dec 9, 2026, 1:15 AM',
    unread: false,
    starred: false,
    muted: false,
    labels: ['work'],
  },
  {
    id: 'mail-12',
    accountId: 'acc-1',
    folder: 'archive',
    category: 'forums',
    from: 'Sofia Almeida',
    email: 'sofia@volum.dev',
    subject: 'Design Systems Token Naming RFC #14',
    preview:
      'Consensus reached on semantic surface tokens (`--sidebar-accent`, `--chart-1..5`) for shared templates...',
    body: 'Recording final approval on RFC #14 so downstream apps consume unified OKLCH semantic CSS tokens across Light and Dark themes.',
    time: 'Dec 8',
    fullDate: 'Dec 8, 2026, 11:30 AM',
    unread: false,
    starred: true,
    muted: false,
    labels: ['work', 'meeting'],
  },
  {
    id: 'mail-13',
    accountId: 'acc-2',
    folder: 'inbox',
    category: 'updates',
    from: 'Jakarta Fleet Dispatch',
    email: 'fleet-jkt@volum.dev',
    subject: 'Dock Appointment Manifest — Morning Shift',
    preview:
      '12 carrier bays confirmed on schedule; refrigeration telemetry nominal across all active vans...',
    body: 'All 12 carrier appointments for the morning wave arrived on time with zero cold-chain exceptions.',
    time: '9:30 AM',
    fullDate: 'Dec 15, 2026, 9:30 AM',
    unread: true,
    starred: false,
    muted: false,
    labels: ['work', 'important'],
  },
  {
    id: 'mail-14',
    accountId: 'acc-2',
    folder: 'inbox',
    category: 'forums',
    from: 'Warehouse Ops',
    email: 'fulfillment@volum.dev',
    subject: 'Carrier Label Printer Firmware Rollout Complete',
    preview:
      'All packing stations across Surabaya and Bandung hubs updated cleanly with zero queue downtime...',
    body: 'Firmware rollout completed across 28 thermal printers. Average label print latency dropped by 180ms.',
    time: 'Yesterday',
    fullDate: 'Dec 14, 2026, 5:10 PM',
    unread: false,
    starred: false,
    muted: false,
    labels: ['work'],
  },
  {
    id: 'mail-15',
    accountId: 'acc-3',
    folder: 'inbox',
    category: 'shopping',
    from: 'Enterprise Billing',
    email: 'ar@volum.dev',
    subject: 'Invoice #INV-2026-091 Payment Confirmed',
    preview:
      'Wire transfer for $14,800.00 cleared cleanly; PDF receipt archived under Settings -> Billing...',
    body: 'Payment for Invoice #INV-2026-091 ($14,800.00) has cleared and is reflected on the Q4 ledger.',
    time: '11:05 AM',
    fullDate: 'Dec 15, 2026, 11:05 AM',
    unread: true,
    starred: true,
    muted: false,
    labels: ['work', 'budget'],
  },
  {
    id: 'mail-16',
    accountId: 'acc-3',
    folder: 'inbox',
    category: 'updates',
    from: 'Tax Compliance',
    email: 'tax@volum.dev',
    subject: 'Monthly VAT Export Ready for Review',
    preview:
      'November VAT summary CSV compiled with reconciled order-level settlement references...',
    body: 'Your monthly VAT export package is ready in Finance Dashboard for final sign-off before filing.',
    time: 'Dec 13',
    fullDate: 'Dec 13, 2026, 2:40 PM',
    unread: false,
    starred: false,
    muted: false,
    labels: ['budget'],
  },
]

export type CalendarEvent = {
  id: string
  title: string
  date: string
  endDate?: string
  startTime: string
  endTime: string
  location: string
  allDay: boolean
  colorClass: string
  description?: string
}

export const CALENDAR_COLOR_SWATCHES = [
  {
    name: 'Amber',
    value:
      'border border-amber-500/30 bg-amber-500/15 text-amber-800 dark:text-amber-300',
  },
  {
    name: 'Sky',
    value:
      'border border-sky-500/30 bg-sky-500/15 text-sky-800 dark:text-sky-300',
  },
  {
    name: 'Emerald',
    value:
      'border border-emerald-500/30 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
  },
  {
    name: 'Violet',
    value:
      'border border-violet-500/30 bg-violet-500/15 text-violet-800 dark:text-violet-300',
  },
  {
    name: 'Rose',
    value:
      'border border-rose-500/30 bg-rose-500/15 text-rose-800 dark:text-rose-300',
  },
  {
    name: 'Slate',
    value:
      'border border-slate-500/30 bg-slate-500/15 text-slate-800 dark:text-slate-300',
  },
]

export const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'evt-1',
    title: 'Quarterly Budget Review',
    date: '2026-12-02',
    startTime: '09:30',
    endTime: '11:00',
    location: 'Finance Suite',
    allDay: false,
    colorClass:
      'border border-amber-500/30 bg-amber-500/15 text-amber-800 dark:text-amber-300',
    description: 'Finalize Q4 departmental capex allocations.',
  },
  {
    id: 'evt-2',
    title: 'Project Deadline',
    date: '2026-12-06',
    startTime: '13:00',
    endTime: '14:30',
    location: 'Engineering Ops',
    allDay: false,
    colorClass:
      'border border-amber-500/30 bg-amber-500/15 text-amber-800 dark:text-amber-300',
    description: 'Freeze branch and verify production smoke tests.',
  },
  {
    id: 'evt-3',
    title: 'Team Meeting',
    date: '2026-12-15',
    startTime: '10:00',
    endTime: '11:00',
    location: 'Studio Room B',
    allDay: false,
    colorClass:
      'border border-sky-500/30 bg-sky-500/15 text-sky-800 dark:text-sky-300',
    description: 'Weekly product design critique and component sign-off.',
  },
  {
    id: 'evt-4',
    title: 'Lunch with Client',
    date: '2026-12-16',
    startTime: '12:00',
    endTime: '13:30',
    location: 'Bistro Central',
    allDay: false,
    colorClass:
      'border border-emerald-500/30 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
  },
  {
    id: 'evt-5',
    title: 'Product Launch',
    date: '2026-12-18',
    endDate: '2026-12-21',
    startTime: '09:00',
    endTime: '18:00',
    location: 'Global Release Portal',
    allDay: true,
    colorClass:
      'border border-violet-500/30 bg-violet-500/15 text-violet-800 dark:text-violet-300',
    description: 'Multi-day storefront v2.2 rollout across all regions.',
  },
  {
    id: 'evt-6',
    title: 'Sales Conference',
    date: '2026-12-19',
    endDate: '2026-12-20',
    startTime: '14:30',
    endTime: '17:00',
    location: 'Auditorium Hall 2',
    allDay: false,
    colorClass:
      'border border-rose-500/30 bg-rose-500/15 text-rose-800 dark:text-rose-300',
  },
  {
    id: 'evt-7',
    title: 'Team Meeting',
    date: '2026-12-20',
    startTime: '09:00',
    endTime: '09:45',
    location: 'Huddle A',
    allDay: false,
    colorClass:
      'border border-amber-500/30 bg-amber-500/15 text-amber-800 dark:text-amber-300',
  },
  {
    id: 'evt-8',
    title: 'Sprint Alignment',
    date: '2026-12-20',
    startTime: '09:45',
    endTime: '10:30',
    location: 'Meet Link',
    allDay: false,
    colorClass:
      'border border-sky-500/30 bg-sky-500/15 text-sky-800 dark:text-sky-300',
  },
  {
    id: 'evt-9',
    title: 'Review contracts',
    date: '2026-12-20',
    startTime: '14:00',
    endTime: '15:00',
    location: 'Legal Review',
    allDay: false,
    colorClass:
      'border border-emerald-500/30 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
  },
  {
    id: 'evt-10',
    title: 'Marketing Strategy Session',
    date: '2026-12-24',
    startTime: '10:00',
    endTime: '11:30',
    location: 'Main Boardroom',
    allDay: false,
    colorClass:
      'border border-emerald-500/30 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
  },
  {
    id: 'evt-11',
    title: 'Annual Shareholders Meeting',
    date: '2027-01-01',
    startTime: '09:00',
    endTime: '12:00',
    location: 'Executive Hall',
    allDay: true,
    colorClass:
      'border border-sky-500/30 bg-sky-500/15 text-sky-800 dark:text-sky-300',
  },
]

export type TodoStatus = 'pending' | 'in-progress' | 'completed'

export type TodoItem = {
  id: string
  title: string
  status: TodoStatus
  priority: KanbanPriority
  due: string
  starred: boolean
}

export const INITIAL_TODOS: TodoItem[] = [
  {
    id: 'td-1',
    title: 'Verify RTL drawer alignment on mobile viewport',
    status: 'in-progress',
    priority: 'high',
    due: 'Today',
    starred: true,
  },
  {
    id: 'td-2',
    title: 'Export monthly e-commerce fulfillment CSV',
    status: 'pending',
    priority: 'medium',
    due: 'Tomorrow',
    starred: false,
  },
  {
    id: 'td-3',
    title: 'Rotate staging webhook secret keys',
    status: 'completed',
    priority: 'high',
    due: 'Dec 13',
    starred: true,
  },
  {
    id: 'td-4',
    title: 'Review POS floor 2 table seating map',
    status: 'pending',
    priority: 'low',
    due: 'Dec 19',
    starred: false,
  },
]

export type ExplorerNode = {
  id: string
  parentId: string | null
  name: string
  kind: 'folder' | 'file'
  size: string
  modified: string
}

export const INITIAL_EXPLORER_NODES: ExplorerNode[] = [
  {
    id: 'fld-design',
    parentId: null,
    name: 'Design Assets',
    kind: 'folder',
    size: '—',
    modified: '2026-12-14',
  },
  {
    id: 'fld-reports',
    parentId: null,
    name: 'Finance Exports',
    kind: 'folder',
    size: '—',
    modified: '2026-12-13',
  },
  {
    id: 'fld-specs',
    parentId: null,
    name: 'Product Specs',
    kind: 'folder',
    size: '—',
    modified: '2026-12-14',
  },
  {
    id: 'fld-brand',
    parentId: null,
    name: 'Brand Kit',
    kind: 'folder',
    size: '—',
    modified: '2026-12-11',
  },
  {
    id: 'fld-clients',
    parentId: null,
    name: 'Client Deliverables',
    kind: 'folder',
    size: '—',
    modified: '2026-12-12',
  },
  {
    id: 'fld-rfcs',
    parentId: null,
    name: 'Engineering RFCs',
    kind: 'folder',
    size: '—',
    modified: '2026-12-10',
  },
  {
    id: 'file-spec',
    parentId: null,
    name: 'volum-admin-architecture.pdf',
    kind: 'file',
    size: '3.2 MB',
    modified: '2026-12-14',
  },
  {
    id: 'file-ui-kit',
    parentId: null,
    name: 'volum-ui-components-v2.fig',
    kind: 'file',
    size: '24.6 MB',
    modified: '2026-12-15',
  },
  {
    id: 'file-roadmap',
    parentId: null,
    name: 'q1-product-roadmap.xlsx',
    kind: 'file',
    size: '1.1 MB',
    modified: '2026-12-13',
  },
  {
    id: 'file-revenue',
    parentId: null,
    name: 'monthly-revenue-summary.csv',
    kind: 'file',
    size: '842 KB',
    modified: '2026-12-12',
  },
  {
    id: 'file-hero-shot',
    parentId: null,
    name: 'dashboard-hero-preview.png',
    kind: 'file',
    size: '2.8 MB',
    modified: '2026-12-11',
  },
  {
    id: 'file-walkthrough',
    parentId: null,
    name: 'checkout-flow-demo.mp4',
    kind: 'file',
    size: '14.5 MB',
    modified: '2026-12-10',
  },
  {
    id: 'file-changelog',
    parentId: null,
    name: 'release-2.2-notes.md',
    kind: 'file',
    size: '36 KB',
    modified: '2026-12-15',
  },
  {
    id: 'file-media-pack',
    parentId: null,
    name: 'press-screenshots-pack.zip',
    kind: 'file',
    size: '42.0 MB',
    modified: '2026-12-09',
  },
  {
    id: 'file-sla',
    parentId: null,
    name: 'enterprise-sla-template.docx',
    kind: 'file',
    size: '512 KB',
    modified: '2026-12-08',
  },
  {
    id: 'file-tokens',
    parentId: 'fld-design',
    name: 'theme-presets-oklch.json',
    kind: 'file',
    size: '48 KB',
    modified: '2026-12-12',
  },
  {
    id: 'file-icons',
    parentId: 'fld-design',
    name: 'brand-logos-pack.zip',
    kind: 'file',
    size: '18.4 MB',
    modified: '2026-12-11',
  },
  {
    id: 'file-q4',
    parentId: 'fld-reports',
    name: 'q4-settlement-ledger.csv',
    kind: 'file',
    size: '640 KB',
    modified: '2026-12-14',
  },
  {
    id: 'file-rfc-14',
    parentId: 'fld-rfcs',
    name: 'rfc-014-semantic-tokens.md',
    kind: 'file',
    size: '24 KB',
    modified: '2026-12-10',
  },
  {
    id: 'file-prd-checkout',
    parentId: 'fld-specs',
    name: 'checkout-v3-prd.pdf',
    kind: 'file',
    size: '1.8 MB',
    modified: '2026-12-14',
  },
  {
    id: 'file-brand-guide',
    parentId: 'fld-brand',
    name: 'volum-typography-guidelines.pdf',
    kind: 'file',
    size: '4.7 MB',
    modified: '2026-12-11',
  },
  {
    id: 'file-handover',
    parentId: 'fld-clients',
    name: 'nordic-retail-handover.zip',
    kind: 'file',
    size: '12.1 MB',
    modified: '2026-12-12',
  },
]

export type SocialCommentItem = {
  id: string
  author: string
  text: string
  timeAgo: string
  likes: number
  liked?: boolean
}

export type SocialPostItem = {
  id: string
  author: string
  verified?: boolean
  timeAgo: string
  kind: 'photo' | 'video' | 'text'
  mediaArtwork?: 'office' | 'alps' | 'pizza' | 'skyline'
  uploadedUrl?: string
  content: string
  likes: number
  liked: boolean
  saved: boolean
  audience: 'Public' | 'Friends' | 'Only me'
  likerNames: [string, string]
  comments: SocialCommentItem[]
}

export type SocialStoryItem = {
  id: string
  shortName: string
  fullName: string
  hasNew: boolean
  title: string
  subtitle: string
  uploadedUrl?: string
}

export type SocialAccountItem = {
  id: string
  name: string
  subtitle: string
  initialFollowing?: boolean
}

export const INITIAL_SOCIAL_STORIES: SocialStoryItem[] = [
  {
    id: 'story-elon',
    shortName: 'Elon',
    fullName: 'Elon Musk',
    hasNew: true,
    title: 'Product Reveal Teaser',
    subtitle: 'Short intro teaser for the new Grok feature.',
  },
  {
    id: 'story-olivia',
    shortName: 'Olivia',
    fullName: 'Olivia Carter',
    hasNew: true,
    title: 'Morning Espresso Bar',
    subtitle: 'Dialing in a fresh single-origin pour-over.',
  },
  {
    id: 'story-azumi',
    shortName: 'Azumi',
    fullName: 'Azumi Tanaka',
    hasNew: false,
    title: 'Tokyo Night Walk',
    subtitle: 'Neon reflections after rain in Shibuya.',
  },
  {
    id: 'story-xander',
    shortName: 'Xander',
    fullName: 'Xander Ellis',
    hasNew: false,
    title: 'Desk Setup 2026',
    subtitle: 'Minimal walnut desk with dual studio displays.',
  },
  {
    id: 'story-theo',
    shortName: 'Theo',
    fullName: 'Theo Black',
    hasNew: false,
    title: 'Studio Jam Session',
    subtitle: "Layering analog synths for tonight's mix.",
  },
  {
    id: 'story-david',
    shortName: 'David',
    fullName: 'David Gilbert',
    hasNew: false,
    title: 'Coastal Trail Run',
    subtitle: '10k sunrise run along the ridge.',
  },
  {
    id: 'story-gerard',
    shortName: 'Gerard',
    fullName: 'Gerard Way',
    hasNew: false,
    title: 'Backstage Soundcheck',
    subtitle: 'Testing pedalboard tones before doors open.',
  },
  {
    id: 'story-asuna',
    shortName: 'Asuna',
    fullName: 'Asuna Yuuki',
    hasNew: false,
    title: 'Matcha & Sketchbook',
    subtitle: 'UI explorations over iced matcha.',
  },
]

export const INITIAL_SOCIAL_POSTS: SocialPostItem[] = [
  {
    id: 'post-crunchtech',
    author: 'crunchtech',
    verified: true,
    timeAgo: '8m ago',
    kind: 'photo',
    mediaArtwork: 'office',
    content:
      'Our new office in the hills is finally finished. Big windows, lots of wood and a tree we refused to cut down 🌳',
    likes: 1243,
    liked: true,
    saved: false,
    audience: 'Public',
    likerNames: ['mike_wilson', 'jane_smith'],
    comments: [
      {
        id: 'c-1',
        author: 'mike_wilson',
        text: 'Where is this place?',
        timeAgo: '5m ago',
        likes: 3,
      },
      {
        id: 'c-2',
        author: 'jane_smith',
        text: 'This house looks beautiful',
        timeAgo: '2m ago',
        likes: 12,
      },
      {
        id: 'c-3',
        author: 'john_doe',
        text: 'Amazing design! 🔥',
        timeAgo: '30s ago',
        likes: 5,
      },
    ],
  },
  {
    id: 'post-thoughts',
    author: 'thoughts_daily',
    timeAgo: '15m ago',
    kind: 'text',
    content:
      'Success comes by taking small steps every day. Every step you take today lays the foundation for tomorrow. Never give up! 💪✨',
    likes: 892,
    liked: false,
    saved: false,
    audience: 'Public',
    likerNames: ['alex_chen', 'mary_suez'],
    comments: [
      {
        id: 'c-4',
        author: 'alex_chen',
        text: 'Needed this reminder today.',
        timeAgo: '10m ago',
        likes: 4,
      },
      {
        id: 'c-5',
        author: 'mary_suez',
        text: 'Consistency always wins.',
        timeAgo: '4m ago',
        likes: 7,
      },
    ],
  },
  {
    id: 'post-travel',
    author: 'travel_vibes',
    verified: true,
    timeAgo: '1h ago',
    kind: 'video',
    mediaArtwork: 'alps',
    content:
      'An amazing sunset in the Alps 🏔️ I will never forget this moment!',
    likes: 3421,
    liked: false,
    saved: false,
    audience: 'Public',
    likerNames: ['theo_black', 'azumi_t'],
    comments: [
      {
        id: 'c-6',
        author: 'theo_black',
        text: 'Those ridge colors look unreal.',
        timeAgo: '45m ago',
        likes: 14,
      },
      {
        id: 'c-7',
        author: 'azumi_t',
        text: 'Which trailhead did you hike from?',
        timeAgo: '32m ago',
        likes: 6,
      },
      {
        id: 'c-8',
        author: 'olivia_c',
        text: 'Adding this spot to my fall list!',
        timeAgo: '18m ago',
        likes: 9,
      },
    ],
  },
  {
    id: 'post-foodie',
    author: 'foodie_paradise',
    timeAgo: '2h ago',
    kind: 'photo',
    mediaArtwork: 'pizza',
    content: 'Homemade Italian pizza 🍕 Recipe in the comments!',
    likes: 2156,
    liked: false,
    saved: false,
    audience: 'Public',
    likerNames: ['david_g', 'edgar_w'],
    comments: [
      {
        id: 'c-9',
        author: 'foodie_paradise',
        text: '72h cold-fermented Tipo 00 dough baked at 450C for 90s!',
        timeAgo: '1h ago',
        likes: 31,
      },
      {
        id: 'c-10',
        author: 'edgar_w',
        text: 'That crust blister is perfection.',
        timeAgo: '40m ago',
        likes: 8,
      },
    ],
  },
  {
    id: 'post-dev',
    author: 'dev_community',
    verified: true,
    timeAgo: '3h ago',
    kind: 'text',
    content:
      '🚀 Tips for beginners:\n\n1. Write code every day\n2. Work on projects\n3. Engage with the community\n4. Never stop learning\n\n#coding #developer #tips',
    likes: 4521,
    liked: false,
    saved: false,
    audience: 'Public',
    likerNames: ['xander_e', 'asuna_y'],
    comments: [
      {
        id: 'c-11',
        author: 'xander_e',
        text: '#2 made the biggest difference for me.',
        timeAgo: '2h ago',
        likes: 19,
      },
      {
        id: 'c-12',
        author: 'asuna_y',
        text: 'Shipping small weekend projects beats tutorials every time.',
        timeAgo: '1h ago',
        likes: 15,
      },
    ],
  },
  {
    id: 'post-urban',
    author: 'urban_lens',
    timeAgo: '5h ago',
    kind: 'photo',
    mediaArtwork: 'skyline',
    content:
      'City lights from the 40th floor. Worth every step of the climb 🌆',
    likes: 1876,
    liked: false,
    saved: false,
    audience: 'Public',
    likerNames: ['toby', 'crunchtech'],
    comments: [
      {
        id: 'c-13',
        author: 'olivia_c',
        text: 'Clean framing on the skyline reflection.',
        timeAgo: '4h ago',
        likes: 11,
      },
    ],
  },
  {
    id: 'post-green',
    author: 'green_thumb',
    timeAgo: '8h ago',
    kind: 'text',
    content:
      'Repotted all 23 houseplants today. My back hurts but the monstera finally has room to grow 🪴',
    likes: 642,
    liked: false,
    saved: false,
    audience: 'Public',
    likerNames: ['mary_suez', 'jane_smith'],
    comments: [
      {
        id: 'c-14',
        author: 'jane_smith',
        text: 'Make sure the terracotta pot has extra perlite drainage!',
        timeAgo: '6h ago',
        likes: 5,
      },
      {
        id: 'c-15',
        author: 'mike_wilson',
        text: '23 plants is serious dedication.',
        timeAgo: '5h ago',
        likes: 4,
      },
    ],
  },
]

export const SOCIAL_SUGGESTED_ACCOUNTS: SocialAccountItem[] = [
  { id: 'sug-1', name: 'Azunyan Senpai', subtitle: 'Followed by Mary' },
  { id: 'sug-2', name: 'Oarack Babama', subtitle: 'New to the app' },
  { id: 'sug-3', name: 'David Gilmore', subtitle: 'Followed by Gerard' },
  {
    id: 'sug-4',
    name: 'Gerard Way',
    subtitle: 'Follows you',
    initialFollowing: true,
  },
  { id: 'sug-5', name: 'Mary Suez', subtitle: '12 mutual friends' },
  { id: 'sug-6', name: 'Edgar Wright', subtitle: 'Followed by Frank' },
]

export const SOCIAL_TRENDING_ARTISTS: SocialAccountItem[] = [
  { id: 'art-1', name: 'Saylor Twift', subtitle: '98.2M followers' },
  { id: 'art-2', name: 'Frank Iero', subtitle: '3.1M followers' },
  { id: 'art-3', name: 'Charlie XXX', subtitle: '7.4M followers' },
  { id: 'art-4', name: 'Star Warz', subtitle: '1.8M followers' },
]

export type WorkflowStepCategory = 'trigger' | 'action'

export type WorkflowBrand =
  | 'stripe'
  | 'webhook'
  | 'schedule'
  | 'form'
  | 'email'
  | 'sheets'
  | 'chatgpt'
  | 'slack'
  | 'hubspot'
  | 'delay'

export type WorkflowStepConfig = {
  account?: string
  connected?: boolean
  event?: string
  currency?: 'USD' | 'EUR' | 'GBP'
  minAmount?: string
  liveMode?: boolean
  model?: string
  prompt?: string
  target?: string
  template?: string
  retryOnFailure: boolean
  failurePolicy: 'stop' | 'continue' | 'fallback'
  timeoutSeconds: number
}

export type WorkflowPaletteItem = {
  paletteId: string
  brand: WorkflowBrand
  category: WorkflowStepCategory
  title: string
  paletteSubtitle: string
  defaultSummary: string
  defaultDescription?: string
  defaultFavorite?: boolean
  defaultConfig: WorkflowStepConfig
}

export type WorkflowNode = {
  id: string
  paletteId: string
  brand: WorkflowBrand
  category: WorkflowStepCategory
  title: string
  subtitle: string
  summary: string
  description?: string
  x: number
  y: number
  config: WorkflowStepConfig
}

export type WorkflowEdge = {
  id: string
  source: string
  sourceHandle: 'bottom' | 'right'
  target: string
  targetHandle: 'top' | 'left'
}

export const WORKFLOW_PALETTE: WorkflowPaletteItem[] = [
  {
    paletteId: 'stripe-payment',
    brand: 'stripe',
    category: 'trigger',
    title: 'Stripe',
    paletteSubtitle: 'Payment succeeded',
    defaultSummary: 'USD 200+ payments',
    defaultDescription: 'Fires when a customer completes a purchase.',
    defaultConfig: {
      account: 'Acme Store (live)',
      connected: true,
      event: 'payment_intent.succeeded',
      currency: 'USD',
      minAmount: '200',
      liveMode: true,
      retryOnFailure: true,
      failurePolicy: 'stop',
      timeoutSeconds: 30,
    },
  },
  {
    paletteId: 'stripe-checkout',
    brand: 'stripe',
    category: 'trigger',
    title: 'Stripe',
    paletteSubtitle: 'Checkout completed',
    defaultSummary: 'Checkout session paid',
    defaultDescription: 'Triggers after hosted checkout completes.',
    defaultConfig: {
      account: 'Acme Store (live)',
      connected: true,
      event: 'checkout.session.completed',
      currency: 'USD',
      minAmount: '50',
      liveMode: true,
      retryOnFailure: true,
      failurePolicy: 'stop',
      timeoutSeconds: 30,
    },
  },
  {
    paletteId: 'webhook-incoming',
    brand: 'webhook',
    category: 'trigger',
    title: 'Webhook',
    paletteSubtitle: 'Receive incoming webhook',
    defaultSummary: 'POST /hooks/orders',
    defaultDescription: 'Accepts signed JSON payloads over HTTPS.',
    defaultConfig: {
      event: 'order.created',
      target: 'https://hooks.volum.dev/v1/orders',
      liveMode: true,
      retryOnFailure: true,
      failurePolicy: 'stop',
      timeoutSeconds: 15,
    },
  },
  {
    paletteId: 'schedule-cron',
    brand: 'schedule',
    category: 'trigger',
    title: 'Schedule',
    paletteSubtitle: 'Run on a schedule',
    defaultSummary: 'Daily at 09:00 UTC',
    defaultDescription: 'Runs recurring batch automation jobs.',
    defaultConfig: {
      event: '0 9 * * *',
      target: 'UTC',
      liveMode: true,
      retryOnFailure: true,
      failurePolicy: 'continue',
      timeoutSeconds: 60,
    },
  },
  {
    paletteId: 'form-submit',
    brand: 'form',
    category: 'trigger',
    title: 'Form',
    paletteSubtitle: 'New form submission',
    defaultSummary: 'Wholesale Quote Request',
    defaultDescription: 'Captures validated storefront form entries.',
    defaultConfig: {
      event: 'form_submitted',
      target: 'Wholesale Quote Request',
      liveMode: true,
      retryOnFailure: false,
      failurePolicy: 'continue',
      timeoutSeconds: 20,
    },
  },
  {
    paletteId: 'email-inbound',
    brand: 'email',
    category: 'trigger',
    title: 'Email',
    paletteSubtitle: 'New email received',
    defaultSummary: 'Inbox: orders@volum.dev',
    defaultDescription: 'Matches incoming messages with order IDs.',
    defaultConfig: {
      event: 'email.inbound',
      target: 'orders@volum.dev',
      liveMode: true,
      retryOnFailure: false,
      failurePolicy: 'continue',
      timeoutSeconds: 20,
    },
  },
  {
    paletteId: 'sheets-add-row',
    brand: 'sheets',
    category: 'action',
    title: 'Google Sheets',
    paletteSubtitle: 'Add row',
    defaultSummary: 'Add row to Orders 2026',
    defaultConfig: {
      account: 'Ops Workspace (Google)',
      connected: true,
      target: 'Orders 2026 · Sheet1',
      template: '{{customer.email}}, {{amount}}, {{currency}}',
      retryOnFailure: true,
      failurePolicy: 'continue',
      timeoutSeconds: 25,
    },
  },
  {
    paletteId: 'chatgpt-analyze',
    brand: 'chatgpt',
    category: 'action',
    title: 'ChatGPT',
    paletteSubtitle: 'Analyze and generate output',
    defaultSummary: 'Summarize with gpt-4o-mini',
    defaultFavorite: true,
    defaultConfig: {
      account: 'OpenAI Production Key',
      connected: true,
      model: 'gpt-4o-mini',
      prompt: 'Summarize order line items and note any fulfillment flags.',
      retryOnFailure: true,
      failurePolicy: 'fallback',
      timeoutSeconds: 45,
    },
  },
  {
    paletteId: 'email-send',
    brand: 'email',
    category: 'action',
    title: 'Email',
    paletteSubtitle: 'Send email',
    defaultSummary: 'Send “Your order receipt”',
    defaultConfig: {
      account: 'Resend Transactional',
      connected: true,
      target: '{{customer.email}}',
      template: 'Your order receipt',
      retryOnFailure: true,
      failurePolicy: 'stop',
      timeoutSeconds: 20,
    },
  },
  {
    paletteId: 'slack-message',
    brand: 'slack',
    category: 'action',
    title: 'Slack',
    paletteSubtitle: 'Send message',
    defaultSummary: 'Post to #orders',
    defaultFavorite: true,
    defaultConfig: {
      account: 'Volum Slack Bot',
      connected: true,
      target: '#orders',
      template: 'Paid {{currency}} {{amount}} — {{summary}}',
      retryOnFailure: true,
      failurePolicy: 'continue',
      timeoutSeconds: 15,
    },
  },
  {
    paletteId: 'hubspot-contact',
    brand: 'hubspot',
    category: 'action',
    title: 'HubSpot',
    paletteSubtitle: 'Create or update contact',
    defaultSummary: 'Upsert CRM buyer record',
    defaultConfig: {
      account: 'HubSpot Sales Hub',
      connected: true,
      target: 'Contacts · Lifecycle = Customer',
      template: 'sync_ltv=true',
      retryOnFailure: true,
      failurePolicy: 'continue',
      timeoutSeconds: 25,
    },
  },
  {
    paletteId: 'delay-wait',
    brand: 'delay',
    category: 'action',
    title: 'Delay',
    paletteSubtitle: 'Wait before continuing',
    defaultSummary: 'Wait 15 minutes',
    defaultConfig: {
      target: '15 minutes',
      template: 'Business hours window',
      retryOnFailure: false,
      failurePolicy: 'continue',
      timeoutSeconds: 900,
    },
  },
]

export const INITIAL_WORKFLOW_NODES: WorkflowNode[] = [
  {
    id: 'stripe',
    paletteId: 'stripe-payment',
    brand: 'stripe',
    category: 'trigger',
    title: 'Stripe',
    subtitle: 'Payment succeeded',
    summary: 'USD 200+ payments',
    description: 'Fires when a customer completes a purchase.',
    x: 150,
    y: 36,
    config: {
      account: 'Acme Store (live)',
      connected: true,
      event: 'payment_intent.succeeded',
      currency: 'USD',
      minAmount: '200',
      liveMode: true,
      retryOnFailure: true,
      failurePolicy: 'stop',
      timeoutSeconds: 30,
    },
  },
  {
    id: 'sheets',
    paletteId: 'sheets-add-row',
    brand: 'sheets',
    category: 'action',
    title: 'Google Sheets',
    subtitle: 'Add row',
    summary: 'Add row to Orders 2026',
    x: 150,
    y: 214,
    config: {
      account: 'Ops Workspace (Google)',
      connected: true,
      target: 'Orders 2026 · Sheet1',
      template: '{{customer.email}}, {{amount}}, {{currency}}',
      retryOnFailure: true,
      failurePolicy: 'continue',
      timeoutSeconds: 25,
    },
  },
  {
    id: 'chatgpt',
    paletteId: 'chatgpt-analyze',
    brand: 'chatgpt',
    category: 'action',
    title: 'ChatGPT',
    subtitle: 'Analyze and generate output',
    summary: 'Summarize with gpt-4o-mini',
    x: 478,
    y: 214,
    config: {
      account: 'OpenAI Production Key',
      connected: true,
      model: 'gpt-4o-mini',
      prompt: 'Summarize order line items and note any fulfillment flags.',
      retryOnFailure: true,
      failurePolicy: 'fallback',
      timeoutSeconds: 45,
    },
  },
  {
    id: 'email',
    paletteId: 'email-send',
    brand: 'email',
    category: 'action',
    title: 'Email',
    subtitle: 'Send email',
    summary: 'Send “Your order receipt”',
    x: 150,
    y: 360,
    config: {
      account: 'Resend Transactional',
      connected: true,
      target: '{{customer.email}}',
      template: 'Your order receipt',
      retryOnFailure: true,
      failurePolicy: 'stop',
      timeoutSeconds: 20,
    },
  },
  {
    id: 'slack',
    paletteId: 'slack-message',
    brand: 'slack',
    category: 'action',
    title: 'Slack',
    subtitle: 'Send message',
    summary: 'Post to #orders',
    x: 150,
    y: 504,
    config: {
      account: 'Volum Slack Bot',
      connected: true,
      target: '#orders',
      template: 'Paid {{currency}} {{amount}} — {{summary}}',
      retryOnFailure: true,
      failurePolicy: 'continue',
      timeoutSeconds: 15,
    },
  },
]

export const INITIAL_WORKFLOW_EDGES: WorkflowEdge[] = [
  {
    id: 'e1',
    source: 'stripe',
    sourceHandle: 'bottom',
    target: 'sheets',
    targetHandle: 'top',
  },
  {
    id: 'e2',
    source: 'sheets',
    sourceHandle: 'right',
    target: 'chatgpt',
    targetHandle: 'left',
  },
  {
    id: 'e3',
    source: 'sheets',
    sourceHandle: 'bottom',
    target: 'email',
    targetHandle: 'top',
  },
  {
    id: 'e4',
    source: 'email',
    sourceHandle: 'bottom',
    target: 'slack',
    targetHandle: 'top',
  },
]
