import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowUpRight,
  Command,
  KeyRound,
  LayoutDashboard,
  type LucideIcon,
  Palette,
  Search as SearchIcon,
  ShieldAlert,
  Table2,
} from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ConfigDrawer } from '@/components/config-drawer'
import { DataState } from '@/components/data-state'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

type TopicCategory = 'all' | 'navigation' | 'tables' | 'appearance' | 'security'

type HelpTopic = {
  id: string
  category: Exclude<TopicCategory, 'all'>
  categoryLabel: string
  title: string
  summary: string
  icon: LucideIcon
  linkTo:
    | '/'
    | '/tasks'
    | '/users'
    | '/settings/appearance'
    | '/clerk/sign-in'
    | '/terms'
  linkLabel: string
}

const helpTopics: HelpTopic[] = [
  {
    id: 'command-navigation',
    category: 'navigation',
    categoryLabel: 'Navigation',
    title: 'Shell & command menu',
    summary:
      'Use the collapsible sidebar or press Cmd/Ctrl+K from any workspace route to jump directly to pages or switch color themes.',
    icon: Command,
    linkTo: '/',
    linkLabel: 'Open Dashboard',
  },
  {
    id: 'table-url-state',
    category: 'tables',
    categoryLabel: 'Tables & Data',
    title: 'URL-backed filters & pagination',
    summary:
      'Tasks and Users tables keep search queries, facet filters, and page indices synchronized with URL search parameters for shareable views.',
    icon: Table2,
    linkTo: '/tasks',
    linkLabel: 'Inspect Tasks table',
  },
  {
    id: 'table-states',
    category: 'tables',
    categoryLabel: 'Tables & Data',
    title: 'Reusable data states',
    summary:
      'Shared DataState covers loading skeletons, first-run empty, filtered-empty with one-click reset, error retry, and forbidden surfaces.',
    icon: LayoutDashboard,
    linkTo: '/users',
    linkLabel: 'Inspect Users table',
  },
  {
    id: 'theme-rtl',
    category: 'appearance',
    categoryLabel: 'Appearance',
    title: 'Themes, layout variants & RTL',
    summary:
      'Switch light/dark/system themes, sidebar inset/floating/default variants, fonts, and LTR/RTL reading direction via Settings or the Config drawer.',
    icon: Palette,
    linkTo: '/settings/appearance',
    linkLabel: 'Appearance settings',
  },
  {
    id: 'optional-clerk',
    category: 'security',
    categoryLabel: 'Auth & Scope',
    title: 'Optional Clerk integration',
    summary:
      'Clerk auth routes stay isolated under /clerk and show guided setup instructions when VITE_CLERK_PUBLISHABLE_KEY is not configured.',
    icon: KeyRound,
    linkTo: '/clerk/sign-in',
    linkLabel: 'View Clerk setup',
  },
  {
    id: 'demo-boundaries',
    category: 'security',
    categoryLabel: 'Auth & Scope',
    title: 'Demo data & auth boundaries',
    summary:
      'Ordinary _authenticated routes are a UI pattern reference without server-side auth, tenant isolation, or operational persistence.',
    icon: ShieldAlert,
    linkTo: '/terms',
    linkLabel: 'Read reference terms',
  },
]

const shortcuts = [
  { keys: '⌘K / Ctrl+K', action: 'Open global command menu' },
  { keys: '⌘B / Ctrl+B', action: 'Collapse or expand sidebar' },
  { keys: 'Esc', action: 'Close active dialog or clear table bulk selection' },
]

export function HelpCenter() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<TopicCategory>('all')

  const normalizedQuery = query.trim().toLowerCase()
  const filteredTopics = helpTopics.filter((topic) => {
    const matchesCategory = category === 'all' || topic.category === category
    const matchesQuery =
      normalizedQuery.length === 0 ||
      topic.title.toLowerCase().includes(normalizedQuery) ||
      topic.summary.toLowerCase().includes(normalizedQuery) ||
      topic.categoryLabel.toLowerCase().includes(normalizedQuery)
    return matchesCategory && matchesQuery
  })

  const handleReset = () => {
    setQuery('')
    setCategory('all')
  }

  return (
    <>
      <Header fixed>
        <Search className='me-auto' />
        <ThemeSwitch />
        <ConfigDrawer />
        <ProfileDropdown />
      </Header>

      <Main className='flex flex-1 flex-col gap-6'>
        <div className='space-y-1'>
          <h1 className='text-2xl font-bold tracking-[-0.02em]'>Help Center</h1>
          <p className='text-sm text-muted-foreground'>
            Reference guide for volum-admin shell patterns, shortcuts, and demo
            boundaries.
          </p>
        </div>

        <div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
          <div className='relative flex-1 sm:max-w-sm'>
            <SearchIcon
              aria-hidden='true'
              className='pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground'
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder='Search help topics...'
              aria-label='Search help topics'
              className='ps-9'
            />
          </div>

          <Select
            value={category}
            onValueChange={(value) => setCategory(value as TopicCategory)}
          >
            <SelectTrigger
              aria-label='Filter help topics by category'
              className='w-full sm:w-44'
            >
              <SelectValue placeholder='All topics' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All topics</SelectItem>
              <SelectItem value='navigation'>Navigation</SelectItem>
              <SelectItem value='tables'>Tables & Data</SelectItem>
              <SelectItem value='appearance'>Appearance</SelectItem>
              <SelectItem value='security'>Auth & Scope</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredTopics.length > 0 ? (
          <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
            {filteredTopics.map((topic) => {
              const Icon = topic.icon
              return (
                <Card key={topic.id} className='justify-between gap-4 py-5'>
                  <CardHeader className='space-y-2 pb-0'>
                    <div className='flex items-center gap-2'>
                      <Icon
                        aria-hidden='true'
                        className='size-4 shrink-0 text-muted-foreground'
                      />
                      <h2 className='text-base font-semibold'>{topic.title}</h2>
                    </div>
                    <p className='text-xs text-muted-foreground'>
                      {topic.categoryLabel}
                    </p>
                  </CardHeader>
                  <CardContent className='flex flex-1 flex-col justify-between gap-4'>
                    <p className='text-sm text-muted-foreground'>
                      {topic.summary}
                    </p>
                    <Link
                      to={topic.linkTo}
                      className='inline-flex items-center gap-1 text-sm font-medium text-foreground underline-offset-4 hover:underline'
                    >
                      {topic.linkLabel}
                      <ArrowUpRight aria-hidden='true' className='size-4' />
                    </Link>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <DataState
            variant='filtered-empty'
            title='No matching help topics'
            description='No reference topics match your current search or category filter.'
            onAction={handleReset}
            className='rounded-lg border py-12'
          />
        )}

        <Separator />

        <section className='space-y-3'>
          <h2 className='text-base font-semibold'>Keyboard shortcuts</h2>
          <div className='divide-y rounded-lg border'>
            {shortcuts.map((shortcut) => (
              <div
                key={shortcut.keys}
                className='flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm'
              >
                <span className='text-muted-foreground'>{shortcut.action}</span>
                <kbd className='rounded-sm border bg-muted px-2 py-0.5 font-mono text-xs font-medium text-foreground'>
                  {shortcut.keys}
                </kbd>
              </div>
            ))}
          </div>
        </section>
      </Main>
    </>
  )
}
