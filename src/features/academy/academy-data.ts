export const ACADEMY_MONTHLY_PROGRESS = [
  { month: 'Jul', completed: 48, inProgress: 64 },
  { month: 'Aug', completed: 56, inProgress: 70 },
  { month: 'Sep', completed: 62, inProgress: 74 },
  { month: 'Oct', completed: 68, inProgress: 78 },
  { month: 'Nov', completed: 74, inProgress: 82 },
  { month: 'Dec', completed: 79, inProgress: 86 },
]

export const ACADEMY_LEARNING_PATHS = [
  {
    id: 'lp-1',
    title: 'Full-Stack Developer',
    modules: '4/10 modules',
    progress: 40,
  },
  {
    id: 'lp-2',
    title: 'UX Systems Architect',
    modules: '7/12 modules',
    progress: 58,
  },
  {
    id: 'lp-3',
    title: 'Data & Growth Analyst',
    modules: '2/8 modules',
    progress: 25,
  },
  {
    id: 'lp-4',
    title: 'Cloud Operations Lead',
    modules: '5/6 modules',
    progress: 83,
  },
]

export const ACADEMY_LEADERBOARD = [
  {
    id: 'stu-1',
    name: 'Liam Smith',
    points: '5,000 pts',
    avatar: '/images/avatars/avatar-1.jpg',
  },
  {
    id: 'stu-2',
    name: 'Emma Brown',
    points: '4,800 pts',
    avatar: '/images/avatars/avatar-2.jpg',
  },
  {
    id: 'stu-3',
    name: 'Noah Johnson',
    points: '4,600 pts',
    avatar: '/images/avatars/avatar-3.jpg',
  },
  {
    id: 'stu-4',
    name: 'Olivia Davis',
    points: '4,400 pts',
    avatar: '/images/avatars/avatar-4.jpg',
  },
  {
    id: 'stu-5',
    name: 'Sophia Miller',
    points: '4,150 pts',
    avatar: '/images/avatars/avatar-5.jpg',
  },
]

export const ACADEMY_ACTIVITY_BREAKDOWN = [
  { name: 'Mentoring', value: 65.2, hours: 81, color: '#10b981' },
  { name: 'Organization', value: 24.8, hours: 31, color: '#0ea5e9' },
  { name: 'Planning', value: 10.0, hours: 12, color: '#f59e0b' },
]

export type CourseLessonItem = {
  id: string
  module: string
  title: string
  duration: string
  done: boolean
}

export type AcademyCourseItem = {
  id: string
  title: string
  category: string
  level: string
  instructor: string
  instructorRole: string
  instructorAvatar: string
  enrolled: number
  progress: number
  rating: number
  status: 'in-progress' | 'completed' | 'paused'
  duration: string
  image: string
  summary: string
  whoThisIsFor: string[]
  curriculum?: CourseLessonItem[]
}

const ACADEMY_CATEGORY_COVERS: Record<string, string> = {
  'Design Systems': '/images/academy/design-systems.jpg',
  'Frontend Eng': '/images/academy/frontend-eng.jpg',
  Analytics: '/images/academy/analytics.jpg',
  'AI Engineering': '/images/academy/ai-workflows.jpg',
}

export function getCourseCover(categoryOrImage: string): string {
  if (categoryOrImage.startsWith('/')) return categoryOrImage
  return (
    ACADEMY_CATEGORY_COVERS[categoryOrImage] ??
    '/images/academy/design-systems.jpg'
  )
}

const COURSE_CURRICULUM: CourseLessonItem[] = [
  {
    id: 'ls-1',
    module: '1. Semantic Tokens & Themes',
    title: 'Mapping OKLCH surface pairs',
    duration: '18m',
    done: true,
  },
  {
    id: 'ls-2',
    module: '1. Semantic Tokens & Themes',
    title: 'Dynamic CSS variables & radius scales',
    duration: '24m',
    done: true,
  },
  {
    id: 'ls-3',
    module: '2. Accessible Composable Primitives',
    title: 'Keyboard focus rings & ARIA roles',
    duration: '31m',
    done: false,
  },
  {
    id: 'ls-4',
    module: '2. Accessible Composable Primitives',
    title: 'Responsive data tables on mobile',
    duration: '28m',
    done: false,
  },
  {
    id: 'ls-5',
    module: '3. Automated Verification',
    title: 'Playwright browser assertions',
    duration: '22m',
    done: false,
  },
]

export const ACADEMY_COURSES: AcademyCourseItem[] = [
  {
    id: 'crs-01',
    title: 'Design Systems Architecture in Tailwind v4',
    category: 'Design Systems',
    level: 'Intermediate',
    instructor: 'Toby Belhome',
    instructorRole: 'Principal Design Systems Architect',
    instructorAvatar: '/images/avatars/avatar-6.jpg',
    enrolled: 1420,
    progress: 74,
    rating: 4.8,
    status: 'in-progress',
    duration: '8h 20m',
    image: '/images/academy/design-systems.jpg',
    summary:
      'Learn how enterprise teams structure semantic OKLCH design tokens, responsive container layouts, and keyboard-first UI primitives across multi-brand React dashboards.',
    whoThisIsFor: [
      'Design engineers building shared component libraries in React & Tailwind v4',
      'Frontend leads standardizing multi-theme dark/light surface contracts',
      'UI architects enforcing WCAG keyboard & ARIA compliance across enterprise shells',
    ],
    curriculum: COURSE_CURRICULUM,
  },
  {
    id: 'crs-02',
    title: 'Production TanStack Router & Query Patterns',
    category: 'Frontend Eng',
    level: 'Advanced',
    instructor: 'Jonas Park',
    instructorRole: 'Staff Frontend Platform Engineer',
    instructorAvatar: '/images/avatars/avatar-7.jpg',
    enrolled: 980,
    progress: 48,
    rating: 4.7,
    status: 'in-progress',
    duration: '10h 15m',
    image: '/images/academy/frontend-eng.jpg',
    summary:
      'Master type-safe file-based routing, URL search schema validation, route loaders, and optimistic cache invalidation with TanStack Router & Query.',
    whoThisIsFor: [
      'TypeScript developers scaling SPA admin dashboards without route drift',
      'Engineers migrating URL filter & pagination state into validated search schemas',
    ],
  },
  {
    id: 'crs-03',
    title: 'Conversion Telemetry & Attribution Modeling',
    category: 'Analytics',
    level: 'Beginner',
    instructor: 'Nadia Kusuma',
    instructorRole: 'Head of Growth Telemetry',
    instructorAvatar: '/images/avatars/avatar-8.jpg',
    enrolled: 2150,
    progress: 100,
    rating: 4.9,
    status: 'completed',
    duration: '5h 40m',
    image: '/images/academy/analytics.jpg',
    summary:
      'Design server-first event taxonomies, multi-touch attribution models, and deduped checkout pipelines across web and mobile storefronts.',
    whoThisIsFor: [
      'Growth engineers instrumenting clean conversion funnels',
      'Product analysts auditing event deduplication and cohort retention',
    ],
  },
  {
    id: 'crs-04',
    title: 'Automated Storefront Accessibility Audits',
    category: 'Design Systems',
    level: 'Intermediate',
    instructor: 'Sofia Almeida',
    instructorRole: 'Accessibility Engineering Lead',
    instructorAvatar: '/images/avatars/avatar-9.jpg',
    enrolled: 640,
    progress: 25,
    rating: 4.6,
    status: 'paused',
    duration: '6h 10m',
    image: '/images/academy/design-systems.jpg',
    summary:
      'Automate real Chromium focus, contrast, landmark, and live-region regression checks in CI with Vitest Browser Mode and Playwright.',
    whoThisIsFor: [
      'QA & Frontend engineers eliminating WCAG 2.2 AA regressions before release',
      'UI component owners testing roving tabindex and dialog focus trapping',
    ],
  },
  {
    id: 'crs-05',
    title: 'Multi-Agent AI Workflow Orchestration',
    category: 'AI Engineering',
    level: 'Advanced',
    instructor: 'Darius Chen',
    instructorRole: 'Principal AI Systems Architect',
    instructorAvatar: '/images/avatars/avatar-10.jpg',
    enrolled: 1840,
    progress: 62,
    rating: 4.9,
    status: 'in-progress',
    duration: '9h 05m',
    image: '/images/academy/ai-workflows.jpg',
    summary:
      'Architect resilient tool-calling agent graphs, human-in-the-loop approval gates, and deterministic replay evals for production copilot workflows.',
    whoThisIsFor: [
      'AI engineers building reliable multi-step orchestration pipelines',
      'Backend leads monitoring latency, cache hit rates, and model token spend',
    ],
  },
  {
    id: 'crs-06',
    title: 'TanStack Table v8 Server-Driven Grids',
    category: 'Frontend Eng',
    level: 'Intermediate',
    instructor: 'Jonas Park',
    instructorRole: 'Staff Frontend Platform Engineer',
    instructorAvatar: '/images/avatars/avatar-7.jpg',
    enrolled: 1190,
    progress: 100,
    rating: 4.8,
    status: 'completed',
    duration: '5h 30m',
    image: '/images/academy/frontend-eng.jpg',
    summary:
      'Build high-density enterprise data grids featuring faceted filters, bulk row actions, pinned columns, and clean column header menus.',
    whoThisIsFor: [
      'Full-stack developers delivering operational admin tables with TanStack v8',
      'Engineers pairing CSV export and URL persistence with table selection state',
    ],
  },
  {
    id: 'crs-07',
    title: 'SQL Funnel Cohorts & Revenue Attribution',
    category: 'Analytics',
    level: 'Intermediate',
    instructor: 'Nadia Kusuma',
    instructorRole: 'Head of Growth Telemetry',
    instructorAvatar: '/images/avatars/avatar-8.jpg',
    enrolled: 870,
    progress: 38,
    rating: 4.5,
    status: 'in-progress',
    duration: '7h 15m',
    image: '/images/academy/analytics.jpg',
    summary:
      'Write expressive window queries and cohort retention matrices to uncover drop-offs across subscription billing and e-commerce onboarding.',
    whoThisIsFor: [
      'Data & analytics engineers powering executive SaaS & commerce KPIs',
      'Operations managers tracking net dollar retention across cohorts',
    ],
  },
  {
    id: 'crs-08',
    title: 'Prompt Evaluation & LLM Guardrails',
    category: 'AI Engineering',
    level: 'Beginner',
    instructor: 'Clara Vance',
    instructorRole: 'Applied ML Evaluation Lead',
    instructorAvatar: '/images/avatars/avatar-11.jpg',
    enrolled: 1520,
    progress: 100,
    rating: 4.7,
    status: 'completed',
    duration: '4h 50m',
    image: '/images/academy/ai-workflows.jpg',
    summary:
      'Construct structured eval datasets, regression thresholds, and runtime schema validators to harden generative AI outputs in production.',
    whoThisIsFor: [
      'Product engineers shipping structured-output LLM features',
      'Teams establishing repeatable quality benchmarks prior to prompt changes',
    ],
  },
]
