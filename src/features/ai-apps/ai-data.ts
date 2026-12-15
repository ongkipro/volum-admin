export type AiChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  attachmentName?: string
}

export const AI_MODELS = [
  'Volum Pro 2.5',
  'Volum Fast Flash',
  'Volum Code Reasoning',
]

export const AI_V1_STARTER_PROMPTS = [
  "What's the latest tech trend?",
  'How does this work?',
  'Generate an image of a cat',
  'Generate a REST API with Express.js',
  'What’s the best UX for onboarding?',
]

export const AI_V2_STARTER_MODES = [
  {
    id: 'summary',
    label: 'Summary',
    prompt: 'Summarize Q4 conversion growth drivers in 3 executive bullets.',
  },
  {
    id: 'code',
    label: 'Code',
    prompt: 'Draft a typed TypeScript retry helper with exponential backoff.',
  },
  {
    id: 'design',
    label: 'Design',
    prompt: 'Suggest mobile sheet and empty-state improvements for Checkout.',
  },
  {
    id: 'research',
    label: 'Research',
    prompt: 'Compare webhook idempotency strategies across high-volume queues.',
  },
] as const

export type AiThread = {
  id: string
  title: string
  group: 'Today' | 'Yesterday' | 'Previous 7 days'
  model: string
  messages: AiChatMessage[]
}

export const INITIAL_AI_THREADS: AiThread[] = [
  {
    id: 'th-1',
    title: 'Something I learned today',
    group: 'Today',
    model: 'Volum Pro 2.5',
    messages: [
      {
        id: 'm-1',
        role: 'user',
        content:
          'What drove the 18.5% monthly lift in mobile checkout conversion?',
        timestamp: '10:12',
      },
      {
        id: 'm-2',
        role: 'assistant',
        content:
          'Single-page conditional payment fields cut form abandonment by 14%, while Express QRIS/Apple Pay shortcuts reduced median mobile checkout duration to 38 seconds.',
        timestamp: '10:12',
      },
    ],
  },
  {
    id: 'th-2',
    title: 'Best travel experience',
    group: 'Today',
    model: 'Volum Fast Flash',
    messages: [
      {
        id: 'm-2a',
        role: 'user',
        content: 'Outline a 3-day offsite itinerary balanced with deep work.',
        timestamp: '09:05',
      },
      {
        id: 'm-2b',
        role: 'assistant',
        content:
          'Pair morning architecture workshops (09:00–12:00) with afternoon async explorations and an end-of-day demo recap.',
        timestamp: '09:06',
      },
    ],
  },
  {
    id: 'th-3',
    title: 'Q4 Storefront Conversion Audit',
    group: 'Today',
    model: 'Volum Pro 2.5',
    messages: [
      {
        id: 'm-3a',
        role: 'user',
        content:
          'Audit product detail page drop-off points on 390px viewports.',
        timestamp: '08:15',
      },
      {
        id: 'm-3b',
        role: 'assistant',
        content:
          'Sticky mobile add-to-cart bars and collapsed shipping specs lifted viewport engagement by 21%.',
        timestamp: '08:15',
      },
    ],
  },
  {
    id: 'th-4',
    title: 'If you could teleport anywhere',
    group: 'Yesterday',
    model: 'Volum Fast Flash',
    messages: [
      {
        id: 'm-4a',
        role: 'user',
        content:
          'Check accessibility contrast for --chart-1 through --chart-4 on dark cards.',
        timestamp: '16:40',
      },
      {
        id: 'm-4b',
        role: 'assistant',
        content:
          'All four chart ramps maintain >= 4.2:1 luminance separation against dark card backgrounds in theme-presets.ts.',
        timestamp: '16:40',
      },
    ],
  },
  {
    id: 'th-5',
    title: 'One goal for this year',
    group: 'Previous 7 days',
    model: 'Volum Pro 2.5',
    messages: [
      {
        id: 'm-5a',
        role: 'user',
        content: 'Draft quarterly engineering reliability OKRs.',
        timestamp: 'Dec 12',
      },
      {
        id: 'm-5b',
        role: 'assistant',
        content:
          'Target 99.95% webhook delivery SLO, <200ms p95 table queries, and zero accessibility regressions in CI.',
        timestamp: 'Dec 12',
      },
    ],
  },
  {
    id: 'th-6',
    title: 'Flexbox vs CSS Grid',
    group: 'Previous 7 days',
    model: 'Volum Code Reasoning',
    messages: [
      {
        id: 'm-6a',
        role: 'user',
        content: 'When should dashboard shells use CSS Grid vs Flex columns?',
        timestamp: 'Dec 11',
      },
      {
        id: 'm-6b',
        role: 'assistant',
        content:
          'Use CSS Grid for two-dimensional widget Bento cards and Flexbox (`min-h-0 flex-1`) for full-height tri-pane scroll viewports.',
        timestamp: 'Dec 11',
      },
    ],
  },
  {
    id: 'th-7',
    title: 'Logistics Webhook Idempotency Key',
    group: 'Previous 7 days',
    model: 'Volum Code Reasoning',
    messages: [
      {
        id: 'm-7a',
        role: 'user',
        content:
          'Suggest a deduplication pattern for courier delivery webhooks.',
        timestamp: 'Dec 10',
      },
      {
        id: 'm-7b',
        role: 'assistant',
        content:
          'Insert `(provider, event_id)` into an idempotency table with a unique index inside the same transaction as shipment status mutation.',
        timestamp: 'Dec 10',
      },
    ],
  },
  {
    id: 'th-8',
    title: 'Learning new skills',
    group: 'Previous 7 days',
    model: 'Volum Fast Flash',
    messages: [
      {
        id: 'm-8a',
        role: 'user',
        content: 'Create a 4-week study plan for PostgreSQL query tuning.',
        timestamp: 'Dec 9',
      },
      {
        id: 'm-8b',
        role: 'assistant',
        content:
          'Week 1: EXPLAIN ANALYZE buffers; Week 2: B-tree & partial indexes; Week 3: keyset pagination; Week 4: lock contention profiling.',
        timestamp: 'Dec 9',
      },
    ],
  },
]

export type GeneratedArtwork = {
  id: string
  prompt: string
  style: string
  aspect: '1:1' | '16:9' | '4:3' | '3:2' | '9:16'
  dateGroup: string
  seed: number
  favorite: boolean
  guidance?: number
  negativePrompt?: string
  palette: [string, string, string]
}

export const INITIAL_ARTWORKS: GeneratedArtwork[] = [
  {
    id: 'art-1',
    prompt:
      'Minimalist geometric architectural atrium in soft morning sunlight',
    style: 'Architectural Render',
    aspect: '1:1',
    dateGroup: 'Today',
    seed: 4821,
    favorite: true,
    guidance: 7.5,
    palette: ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)'],
  },
  {
    id: 'art-2',
    prompt: 'Brushed titanium wireless headphones product studio macro shot',
    style: 'Product Studio',
    aspect: '16:9',
    dateGroup: 'Today',
    seed: 9104,
    favorite: false,
    guidance: 8.5,
    palette: ['var(--primary)', 'var(--chart-4)', 'var(--chart-2)'],
  },
  {
    id: 'art-3',
    prompt: 'Matte ceramic espresso pour-over dripper on travertine plinth',
    style: 'Product Studio',
    aspect: '3:2',
    dateGroup: 'Today',
    seed: 6412,
    favorite: true,
    guidance: 7.0,
    palette: ['var(--chart-2)', 'var(--chart-5)', 'var(--chart-1)'],
  },
  {
    id: 'art-4',
    prompt:
      'Vertical neon glass skyscraper facade reflected after evening rain',
    style: 'Minimal Gradient',
    aspect: '9:16',
    dateGroup: 'Today',
    seed: 7740,
    favorite: false,
    guidance: 9.0,
    palette: ['var(--chart-4)', 'var(--primary)', 'var(--chart-3)'],
  },
  {
    id: 'art-5',
    prompt: 'Isometric modular warehouse sorting hub clean vector illustration',
    style: 'Vector Editorial',
    aspect: '4:3',
    dateGroup: 'Yesterday',
    seed: 3371,
    favorite: true,
    guidance: 6.5,
    palette: ['var(--chart-3)', 'var(--chart-1)', 'var(--chart-5)'],
  },
  {
    id: 'art-6',
    prompt: 'Nordic timber pavilion overlooking calm alpine fjord at dawn',
    style: 'Architectural Render',
    aspect: '16:9',
    dateGroup: 'Yesterday',
    seed: 2298,
    favorite: false,
    guidance: 8.0,
    palette: ['var(--chart-1)', 'var(--chart-4)', 'var(--chart-2)'],
  },
  {
    id: 'art-7',
    prompt: 'Smooth ambient pastel mesh waves for SaaS onboarding hero card',
    style: 'Minimal Gradient',
    aspect: '3:2',
    dateGroup: 'Yesterday',
    seed: 5519,
    favorite: true,
    guidance: 6.0,
    palette: ['var(--chart-2)', 'var(--chart-3)', 'var(--primary)'],
  },
  {
    id: 'art-8',
    prompt: 'Editorial flat diagram of distributed multi-region cloud nodes',
    style: 'Vector Editorial',
    aspect: '1:1',
    dateGroup: 'Yesterday',
    seed: 8043,
    favorite: false,
    guidance: 7.5,
    palette: ['var(--primary)', 'var(--chart-1)', 'var(--chart-4)'],
  },
  {
    id: 'art-9',
    prompt: 'Anodized aluminum smart thermostat mounted on concrete wall',
    style: 'Product Studio',
    aspect: '1:1',
    dateGroup: 'Earlier this week',
    seed: 1934,
    favorite: true,
    guidance: 8.5,
    palette: ['var(--chart-5)', 'var(--chart-2)', 'var(--primary)'],
  },
  {
    id: 'art-10',
    prompt: 'Brutalist concrete gallery staircase bathed in afternoon stripes',
    style: 'Architectural Render',
    aspect: '4:3',
    dateGroup: 'Earlier this week',
    seed: 4167,
    favorite: false,
    guidance: 9.5,
    palette: ['var(--chart-1)', 'var(--chart-5)', 'var(--chart-3)'],
  },
  {
    id: 'art-11',
    prompt: 'Abstract editorial portrait framed with Bauhaus geometric arcs',
    style: 'Vector Editorial',
    aspect: '9:16',
    dateGroup: 'Earlier this week',
    seed: 6892,
    favorite: false,
    guidance: 7.0,
    palette: ['var(--chart-4)', 'var(--chart-2)', 'var(--chart-1)'],
  },
  {
    id: 'art-12',
    prompt: 'Monochrome silver desk lamp casting soft warm gradient halo',
    style: 'Minimal Gradient',
    aspect: '4:3',
    dateGroup: 'Earlier this week',
    seed: 2745,
    favorite: false,
    guidance: 7.5,
    palette: ['var(--chart-3)', 'var(--primary)', 'var(--chart-5)'],
  },
]

export const TTS_EXAMPLE_SCRIPTS = [
  {
    label: 'Product Launch Narration',
    text: 'Welcome to Volum Admin 2.2. Every chart, navigation group, and workspace card responds automatically to your chosen visual tokens.',
  },
  {
    label: 'Order Dispatch Alert',
    text: 'Attention logistics desk: Priority shipment 8810 has departed Port East and is scheduled for Metro South bay arrival at fourteen twenty.',
  },
  {
    label: 'Customer Support IVR',
    text: 'Thank you for calling Volum Support. Your average wait time is currently under two minutes.',
  },
]

export const INITIAL_TTS_CLIPS = [
  {
    id: 'clip-1',
    title: 'Product Launch Narration',
    voice: 'Aria · Neutral Studio',
    duration: '0:12',
    created: 'Today 10:15',
    scriptText: TTS_EXAMPLE_SCRIPTS[0].text,
  },
  {
    id: 'clip-2',
    title: 'Order Dispatch Alert',
    voice: 'Marcus · Deep Broadcast',
    duration: '0:09',
    created: 'Yesterday',
    scriptText: TTS_EXAMPLE_SCRIPTS[1].text,
  },
]
