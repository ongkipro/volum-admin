import { type AiImagePreview } from './ai-message-renderer'

export type AiChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  attachmentName?: string
  imagePreview?: AiImagePreview
  feedback?: 'up' | 'down'
  status?: 'streaming' | 'stopped' | 'error'
  errorDetail?: string
}

export const DEFAULT_DEMO_STREAM_STEP_MS = 35
export const DEMO_STREAM_ERROR_MESSAGE =
  'Simulated demo transport error: unable to reach the offline fixture stream.'

export function shouldSimulateDemoError(prompt: string): boolean {
  const lower = prompt.trim().toLowerCase()
  return lower.includes('/error') || lower.includes('simulate error')
}

export function splitDemoReplyChunks(content: string): string[] {
  const clean = content.trim()
  if (clean.length < 48) {
    return [content]
  }

  const findBreak = (target: number, minIdx: number, maxIdx: number) => {
    const clampedTarget = Math.min(Math.max(target, minIdx), maxIdx)
    const forward = content.indexOf(' ', clampedTarget)
    if (forward !== -1 && forward <= maxIdx) return forward
    const backward = content.lastIndexOf(' ', clampedTarget)
    if (backward >= minIdx) return backward
    return clampedTarget
  }

  const cut1 = findBreak(
    Math.floor(content.length / 3),
    12,
    Math.floor(content.length * 0.55)
  )
  const cut2 = findBreak(
    Math.floor((content.length * 2) / 3),
    cut1 + 12,
    content.length - 12
  )

  const chunks = Array.from(
    new Set([
      content.slice(0, cut1).trimEnd(),
      content.slice(0, cut2).trimEnd(),
      content,
    ])
  ).filter(Boolean)

  return chunks.length > 0 ? chunks : [content]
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

export function buildRichDemoReply(
  prompt: string,
  model: string,
  attachmentName?: string
): Pick<AiChatMessage, 'content' | 'imagePreview'> {
  const lower = prompt.toLowerCase()
  const attachmentClause = attachmentName
    ? ` with attached context \`${attachmentName}\``
    : ''

  if (lower.includes('cat') || lower.includes('generate an image')) {
    return {
      content: `Here is a generated studio render for **"${prompt.slice(0, 80)}"**${attachmentClause}.\n\n- Soft rim lighting with shallow depth-of-field backdrop\n- Balanced neutral color profile ready for light or dark cards`,
      imagePreview: {
        title: 'Editorial Studio Cat Render',
        subtitle: `16:10 · ${model}`,
        variant: 'design',
      },
    }
  }

  if (lower.includes('express') || lower.includes('rest api')) {
    return {
      content: `Here is a lightweight Express.js REST endpoint with typed request validation and JSON responses:\n\n\`\`\`ts\nimport express from 'express'\n\nconst app = express()\napp.use(express.json())\n\napp.get('/api/items', async (_req, res) => {\n  return res.json({ status: 'ok', count: 2 })\n})\n\napp.listen(3000)\n\`\`\`\n\nMount \`express.json()\` before route handlers and return explicit status codes for \`400\` validation errors.`,
    }
  }

  if (
    lower.includes('flexbox') ||
    lower.includes('css') ||
    lower.includes('grid')
  ) {
    return {
      content: `With **CSS Grid**, you can center elements in two lines using \`place-items: center\`:\n\n\`\`\`css\n.container {\n  display: grid;\n  place-items: center;\n  height: 100vh;\n}\n\`\`\`\n\nUse **Flexbox** for single-axis bars and toolbars, and **Grid** for two-dimensional dashboard card layouts.`,
    }
  }

  if (
    lower.includes('retry') ||
    lower.includes('typescript') ||
    lower.includes('backoff')
  ) {
    return {
      content: `Here is a typed TypeScript exponential backoff helper${attachmentClause}:\n\n\`\`\`ts\nexport async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3) {\n  for (let attempt = 0; attempt <= maxRetries; attempt++) {\n    try {\n      return await fn()\n    } catch (error) {\n      if (attempt === maxRetries) throw error\n      await new Promise((r) => setTimeout(r, 150 * 2 ** attempt))\n    }\n  }\n  throw new Error('Retry exhausted')\n}\n\`\`\`\n\nPair this with an idempotency key on \`POST\` mutations so safe retries never duplicate writes.`,
    }
  }

  if (lower.includes('onboarding') || lower.includes('ux')) {
    return {
      content: `Strong SaaS onboarding prioritizes time-to-first-value over long static tours:\n\n- **Progressive checklists:** Reveal setup steps inside the main workspace instead of blocking full-screen modals.\n- **Preloaded sample state:** Let teams explore live charts immediately via realistic demo fixtures.\n- **Empty-state CTAs:** Turn \`0 results\` views into one-click template actions.`,
    }
  }

  if (lower.includes('trend') || lower.includes('how does this work')) {
    return {
      content: `Fetching data in server-rendered apps stays predictable when schema boundaries are explicit:\n\n\`\`\`ts\nexport async function getServerSideProps() {\n  const res = await fetch('https://api.example.com/data')\n  const data = await res.json()\n\n  return {\n    props: { data },\n  }\n}\n\`\`\`\n\nThis handler prepares \`data\` before rendering and keeps streaming responses fast across desktop and mobile viewports.`,
    }
  }

  return {
    content: `Here is a structured analysis for **"${prompt.slice(0, 76)}"**${attachmentClause}:\n\n- **Architecture:** Keep domain state localized and validate inputs at boundaries.\n- **Responsiveness:** Check single-pane mobile drawers at \`390px\` so horizontal overflow stays at \`0\`.\n- **Verification:** Re-run unit and browser interaction checks with **${model}** after wiring real API endpoints.`,
  }
}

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
          'Single-page conditional payment fields cut form abandonment by **14%**, while Express QRIS/Apple Pay shortcuts reduced median mobile checkout duration to `38s`.\n\n- Keep shipping calculations visible above the fold\n- Pre-validate postal code formats before final submit',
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
          'Pair morning architecture workshops (`09:00–12:00`) with afternoon async explorations and a 20-minute end-of-day demo recap.',
        timestamp: '09:06',
      },
    ],
  },
  {
    id: 'th-3',
    title: 'Favorite book',
    group: 'Today',
    model: 'Volum Pro 2.5',
    messages: [
      {
        id: 'm-3a',
        role: 'user',
        content:
          'Suggest two essential product design books for engineering leads.',
        timestamp: '08:15',
      },
      {
        id: 'm-3b',
        role: 'assistant',
        content:
          '- **The Design of Everyday Things** for mental models, affordances, and feedback loops\n- **Designing Data-Intensive Applications** for reliable systems behind fast UIs',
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
          'All four chart ramps maintain `>= 4.2:1` luminance separation against dark card backgrounds in `theme-presets.ts`.',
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
          'Target **99.95% webhook delivery SLO**, `< 200ms` p95 table queries, and zero accessibility regressions in CI.',
        timestamp: 'Dec 12',
      },
    ],
  },
  {
    id: 'th-6',
    title: 'Flexbox vs CSS Grid',
    group: 'Previous 7 days',
    model: 'Volum Pro 2.5',
    messages: [
      {
        id: 'm-6a',
        role: 'user',
        content:
          'How do I center an element horizontally and vertically with Flexbox?',
        timestamp: 'Dec 11',
      },
      {
        id: 'm-6b',
        role: 'assistant',
        content: `CSS Flexbox makes it easier to design flexible and responsive layouts. By using \`display: flex\`, you can align and distribute elements inside a container efficiently. Here's a simple example:\n\n\`\`\`css\n.container {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  height: 100vh;\n}\n\`\`\`\n\nThis centers the content both vertically and horizontally on the page.\n\nWould you like me to show you an example using CSS Grid instead?`,
        timestamp: 'Dec 11',
      },
      {
        id: 'm-6c',
        role: 'user',
        content:
          'Thanks! Can you show how the same layout works with CSS Grid?',
        timestamp: 'Dec 11',
      },
      {
        id: 'm-6d',
        role: 'assistant',
        content: `Sure! With CSS Grid, you can achieve the same centering effect using \`place-items\`. Here's an example:\n\n\`\`\`css\n.container {\n  display: grid;\n  place-items: center;\n  height: 100vh;\n}\n\`\`\`\n\nThis produces the same centered layout, but Grid also provides more control over rows and columns if needed.`,
        timestamp: 'Dec 11',
      },
      {
        id: 'm-6e',
        role: 'user',
        content:
          'That looks much cleaner. When should I prefer Grid over Flexbox?',
        timestamp: 'Dec 11',
      },
      {
        id: 'm-6f',
        role: 'assistant',
        content:
          'Good question! Use **Flexbox** when you’re working with one-dimensional layouts (either a row or a column). Use **Grid** when you need two-dimensional control (both rows and columns).',
        timestamp: 'Dec 11',
      },
    ],
  },
  {
    id: 'th-7',
    title: 'Learning new skills',
    group: 'Previous 7 days',
    model: 'Volum Fast Flash',
    messages: [
      {
        id: 'm-7a',
        role: 'user',
        content: 'Create a 4-week study plan for PostgreSQL query tuning.',
        timestamp: 'Dec 9',
      },
      {
        id: 'm-7b',
        role: 'assistant',
        content:
          '- **Week 1:** `EXPLAIN (ANALYZE, BUFFERS)` basics\n- **Week 2:** Composite & partial B-tree indexes\n- **Week 3:** Keyset pagination over deep offsets\n- **Week 4:** Connection pooling & lock contention profiling',
        timestamp: 'Dec 9',
      },
    ],
  },
  {
    id: 'th-8',
    title: 'Weekend plans',
    group: 'Previous 7 days',
    model: 'Volum Code Reasoning',
    messages: [
      {
        id: 'm-8a',
        role: 'user',
        content:
          'Suggest a lightweight checklist before cutting a v2.2 UI release.',
        timestamp: 'Dec 8',
      },
      {
        id: 'm-8b',
        role: 'assistant',
        content:
          'Verify `pnpm format:check`, `pnpm lint`, `pnpm knip`, `pnpm build`, and inspect key routes in light and dark mode at `390px` and `1440px`.',
        timestamp: 'Dec 8',
      },
    ],
  },
  {
    id: 'th-9',
    title: 'Evening reflections',
    group: 'Previous 7 days',
    model: 'Volum Pro 2.5',
    messages: [
      {
        id: 'm-9a',
        role: 'user',
        content: 'Summarize three principles for keeping admin templates calm.',
        timestamp: 'Dec 7',
      },
      {
        id: 'm-9b',
        role: 'assistant',
        content:
          'Limit accent colors to semantic status signals, preserve generous whitespace in reading columns, and avoid nested scrollbars inside cards.',
        timestamp: 'Dec 7',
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
