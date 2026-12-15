export const ACADEMY_STUDY_SERIES = [
  { day: 'Mon', hours: 2.4 },
  { day: 'Tue', hours: 3.1 },
  { day: 'Wed', hours: 1.8 },
  { day: 'Thu', hours: 3.9 },
  { day: 'Fri', hours: 2.7 },
  { day: 'Sat', hours: 4.2 },
  { day: 'Sun', hours: 3.5 },
]

export const ACADEMY_MONTHLY_PROGRESS = [
  { month: 'Jul', completed: 420, inProgress: 610 },
  { month: 'Aug', completed: 510, inProgress: 680 },
  { month: 'Sep', completed: 585, inProgress: 710 },
  { month: 'Oct', completed: 640, inProgress: 745 },
  { month: 'Nov', completed: 760, inProgress: 790 },
  { month: 'Dec', completed: 842, inProgress: 815 },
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
  enrolled: number
  progress: number
  duration: string
  summary: string
  whoThisIsFor: string[]
  curriculum?: CourseLessonItem[]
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
    enrolled: 1420,
    progress: 74,
    duration: '8h 20m',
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
    enrolled: 980,
    progress: 48,
    duration: '10h 15m',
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
    enrolled: 2150,
    progress: 92,
    duration: '5h 40m',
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
    enrolled: 640,
    progress: 25,
    duration: '6h 10m',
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
    enrolled: 1840,
    progress: 62,
    duration: '9h 05m',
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
    enrolled: 1190,
    progress: 81,
    duration: '5h 30m',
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
    enrolled: 870,
    progress: 38,
    duration: '7h 15m',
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
    enrolled: 1520,
    progress: 15,
    duration: '4h 50m',
    summary:
      'Construct structured eval datasets, regression thresholds, and runtime schema validators to harden generative AI outputs in production.',
    whoThisIsFor: [
      'Product engineers shipping structured-output LLM features',
      'Teams establishing repeatable quality benchmarks prior to prompt changes',
    ],
  },
]
