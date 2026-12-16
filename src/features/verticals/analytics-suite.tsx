import { useMemo, useState } from 'react'
import { differenceInCalendarDays } from 'date-fns'
import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  Activity,
  Clock,
  Coins,
  Cpu,
  Download,
  Globe,
  Mail,
  MousePointerClick,
  Search,
  Ticket,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { cn, getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { DataTableColumnHeader } from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  AI_MODEL_COMPARISON,
  AI_PERIOD_METRICS,
  AI_TOP_COUNTRIES,
  type AiMemberUsageRow,
  type AiPeriod,
  WEB_ACQUISITION,
  WEB_CAMPAIGN_METRICS,
  WEB_COUNTRIES,
  WEB_MONTHLY_EARNINGS,
  WEB_SUPPORT_TICKETS,
  WEB_TOP_PAGES,
  WEB_TRAFFIC_SERIES,
} from './analytics-data'

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
}

const MONO_OPACITIES = [0.92, 0.68, 0.44, 0.22]
const DOT_TONES = [
  'bg-foreground',
  'bg-foreground/70',
  'bg-foreground/45',
  'bg-foreground/20',
]

export function WebsiteAnalyticsDashboard() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 11, 1),
    to: new Date(2026, 11, 15),
  })
  const [chartMetric, setChartMetric] = useState<'sessions' | 'conversions'>(
    'sessions'
  )
  const [pageQuery, setPageQuery] = useState('')
  const [ticketsOpen, setTicketsOpen] = useState(false)
  const [countriesOpen, setCountriesOpen] = useState(false)

  const scaleFactor = useMemo(() => {
    if (!range?.from || !range?.to) return 1
    const days = Math.max(1, differenceInCalendarDays(range.to, range.from) + 1)
    return Math.min(2, Math.max(0.35, Number((days / 15).toFixed(2))))
  }, [range])

  const scaledSeries = useMemo(
    () =>
      WEB_TRAFFIC_SERIES.map((pt) => ({
        day: pt.day,
        sessions: Math.round(pt.sessions * scaleFactor),
        conversions: Math.round(pt.conversions * scaleFactor),
        earnings: Math.round(pt.earnings * scaleFactor),
      })),
    [scaleFactor]
  )

  const totalSessions = useMemo(
    () => scaledSeries.reduce((acc, item) => acc + item.sessions, 0),
    [scaledSeries]
  )
  const totalConversions = useMemo(
    () => scaledSeries.reduce((acc, item) => acc + item.conversions, 0),
    [scaledSeries]
  )
  const totalEarnings = useMemo(
    () => scaledSeries.reduce((acc, item) => acc + item.earnings, 0),
    [scaledSeries]
  )
  const scaledDurationSeconds = Math.round(252 * (0.9 + scaleFactor * 0.1))
  const scaledDuration = `${Math.floor(scaledDurationSeconds / 60)}.${Math.round(
    ((scaledDurationSeconds % 60) / 60) * 10
  )} min`

  const filteredPages = useMemo(() => {
    const q = pageQuery.trim().toLowerCase()
    const base = !q
      ? WEB_TOP_PAGES
      : WEB_TOP_PAGES.filter((p) => p.path.toLowerCase().includes(q))
    return base.map((p) => ({
      ...p,
      views: Math.round(p.views * scaleFactor),
    }))
  }, [pageQuery, scaleFactor])

  const kpis = [
    {
      label: 'Daily active users',
      value: Math.round(3450 * scaleFactor).toLocaleString('en-US'),
      delta: '+12.1%',
      positive: true,
    },
    {
      label: 'Weekly sessions',
      value: totalSessions.toLocaleString('en-US'),
      delta: '-9.8%',
      positive: false,
    },
    {
      label: 'Avg. session duration',
      value: scaledDuration,
      delta: '+7.7%',
      positive: true,
    },
    {
      label: 'Conversion rate',
      value: '2.98%',
      delta: '+4.3%',
      positive: true,
    },
  ]

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>
              Website Analytics
            </h1>
            <p className='text-xs text-muted-foreground'>
              Traffic velocity, acquisition channels, conversion funnel, and
              support resolution.
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <DateRangePicker value={range} onChange={setRange} />
            <Button
              type='button'
              className='h-9 gap-1.5'
              onClick={() => {
                downloadCsv(
                  'volum-website-analytics.csv',
                  ['day', 'sessions', 'conversions', 'earnings'],
                  scaledSeries.map((r) => [
                    r.day,
                    r.sessions,
                    r.conversions,
                    r.earnings,
                  ])
                )
                toast.success('Exported website telemetry snapshot (CSV).')
              }}
            >
              <Download className='size-4' aria-hidden='true' />
              Export
            </Button>
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {kpis.map((item) => (
            <Card key={item.label} className='shadow-none'>
              <CardContent className='space-y-2 pt-5'>
                <div className='flex items-center justify-between gap-2'>
                  <span className='text-xs text-muted-foreground'>
                    {item.label}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums',
                      item.positive
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                    )}
                  >
                    {item.positive ? (
                      <TrendingUp className='size-3' aria-hidden='true' />
                    ) : (
                      <TrendingDown className='size-3' aria-hidden='true' />
                    )}
                    {item.delta}
                  </span>
                </div>
                <div className='text-2xl font-bold tabular-nums'>
                  {item.value}
                </div>
                <div className='text-xs text-muted-foreground'>
                  vs last window
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-8'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  {chartMetric === 'sessions'
                    ? 'Daily Website Sessions'
                    : 'Daily Goal Conversions'}
                </CardTitle>
                <CardDescription className='text-xs'>
                  Weekly earnings &amp; traffic overview
                </CardDescription>
              </div>
              <Tabs
                value={chartMetric}
                onValueChange={(v) =>
                  setChartMetric(v as 'sessions' | 'conversions')
                }
              >
                <TabsList className='h-9'>
                  <TabsTrigger value='sessions' className='h-8 text-xs'>
                    Sessions
                  </TabsTrigger>
                  <TabsTrigger value='conversions' className='h-8 text-xs'>
                    Conversions
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex flex-wrap items-baseline justify-between gap-2'>
                <div className='flex items-baseline gap-2'>
                  <span className='text-2xl font-bold tabular-nums'>
                    ${totalEarnings.toLocaleString('en-US')}
                  </span>
                  <span className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                    +4.2% vs last week
                  </span>
                </div>
                <span className='text-xs text-muted-foreground'>
                  Best day · Fri ({totalConversions.toLocaleString('en-US')}{' '}
                  conv.)
                </span>
              </div>
              <div className='h-56 w-full'>
                <ResponsiveContainer width='100%' height='100%'>
                  <AreaChart data={scaledSeries}>
                    <CartesianGrid
                      vertical={false}
                      stroke='var(--border)'
                      strokeDasharray='3 3'
                    />
                    <XAxis
                      dataKey='day'
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Area
                      type='monotone'
                      isAnimationActive={false}
                      dataKey={chartMetric}
                      name={
                        chartMetric === 'sessions' ? 'Sessions' : 'Conversions'
                      }
                      stroke='var(--foreground)'
                      strokeWidth={2}
                      fill='var(--foreground)'
                      fillOpacity={0.08}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className='grid gap-3 rounded-lg border p-3.5 sm:grid-cols-4'>
                {[
                  {
                    label: 'Earnings',
                    value: `$${totalEarnings.toLocaleString('en-US')}`,
                    pct: 76,
                  },
                  {
                    label: 'Profit',
                    value: `$${Math.round(totalEarnings * 0.47).toLocaleString('en-US')}`,
                    pct: 47,
                  },
                  {
                    label: 'Expense',
                    value: `$${Math.round(totalEarnings * 0.14).toLocaleString('en-US')}`,
                    pct: 14,
                  },
                  {
                    label: 'Tax',
                    value: `$${Math.round(totalEarnings * 0.04).toLocaleString('en-US')}`,
                    pct: 8,
                  },
                ].map((stat) => (
                  <div key={stat.label} className='space-y-1.5'>
                    <div className='text-xs text-muted-foreground'>
                      {stat.label}
                    </div>
                    <div className='text-base font-bold tabular-nums'>
                      {stat.value}
                    </div>
                    <div className='h-1.5 w-full overflow-hidden rounded-full bg-muted'>
                      <div
                        className='h-full rounded-full bg-foreground'
                        style={{ width: `${stat.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Tickets
                </CardTitle>
                <CardDescription className='text-xs'>
                  Support requests this week
                </CardDescription>
              </div>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 text-xs'
                onClick={() => setTicketsOpen(true)}
              >
                Inspect queue
              </Button>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='relative mx-auto h-40 w-full max-w-44'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={[
                        {
                          name: 'Completed',
                          value: WEB_SUPPORT_TICKETS.resolvedPct,
                        },
                        {
                          name: 'Open',
                          value: 100 - WEB_SUPPORT_TICKETS.resolvedPct,
                        },
                      ]}
                      dataKey='value'
                      innerRadius={52}
                      outerRadius={66}
                      strokeWidth={0}
                      isAnimationActive={false}
                    >
                      <Cell fill='var(--foreground)' />
                      <Cell fill='var(--muted)' />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center'>
                  <span className='text-xs text-muted-foreground'>
                    Completed
                  </span>
                  <span className='text-2xl font-bold tabular-nums'>
                    {WEB_SUPPORT_TICKETS.resolvedPct}%
                  </span>
                </div>
              </div>
              <div className='divide-y border-t text-xs'>
                <div className='flex items-center justify-between py-2.5'>
                  <span className='inline-flex items-center gap-2 text-muted-foreground'>
                    <Ticket className='size-3.5' aria-hidden='true' />
                    New Tickets
                  </span>
                  <span className='font-semibold tabular-nums'>
                    {WEB_SUPPORT_TICKETS.newTickets}
                  </span>
                </div>
                <div className='flex items-center justify-between py-2.5'>
                  <span className='inline-flex items-center gap-2 text-muted-foreground'>
                    <Clock className='size-3.5' aria-hidden='true' />
                    Open Tickets
                  </span>
                  <span className='font-semibold tabular-nums'>
                    {WEB_SUPPORT_TICKETS.openTickets}
                  </span>
                </div>
                <div className='flex items-center justify-between py-2.5'>
                  <span className='inline-flex items-center gap-2 text-muted-foreground'>
                    <Activity className='size-3.5' aria-hidden='true' />
                    Response Time
                  </span>
                  <span className='font-semibold tabular-nums'>
                    {WEB_SUPPORT_TICKETS.responseTime}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-3'>
          <Card className='shadow-none'>
            <CardHeader className='pb-3'>
              <CardTitle className='text-base font-semibold'>
                Channel Mix
              </CardTitle>
              <CardDescription className='text-xs'>
                Total 28.5% blended conversion share
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-2 gap-3 text-xs'>
                {WEB_ACQUISITION.map((src, idx) => (
                  <div key={src.name} className='rounded-lg border p-2.5'>
                    <div className='flex items-center gap-1.5 text-muted-foreground'>
                      <span
                        className={cn(
                          'size-2 rounded-full',
                          DOT_TONES[idx % 4]
                        )}
                        aria-hidden='true'
                      />
                      {src.name}
                    </div>
                    <div className='mt-1 text-base font-bold tabular-nums'>
                      {Math.round(src.value * scaleFactor).toLocaleString(
                        'en-US'
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base font-semibold'>
                Average Daily Sales
              </CardTitle>
              <CardDescription className='text-xs'>
                <span className='font-medium text-rose-600 dark:text-rose-400'>
                  -3.2%
                </span>{' '}
                vs last month
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='text-2xl font-bold tabular-nums'>$28,450</div>
              <div className='h-32 w-full'>
                <ResponsiveContainer width='100%' height='100%'>
                  <AreaChart data={scaledSeries}>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Area
                      type='monotone'
                      isAnimationActive={false}
                      dataKey='earnings'
                      name='Sales ($)'
                      stroke='var(--foreground)'
                      strokeWidth={2}
                      fill='var(--foreground)'
                      fillOpacity={0.08}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base font-semibold'>
                Sales Overview
              </CardTitle>
              <CardDescription className='text-xs'>
                <span className='font-medium text-emerald-600 dark:text-emerald-400'>
                  +18.2%
                </span>{' '}
                vs prior 15 days
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='text-2xl font-bold tabular-nums'>$42,500</div>
              <div className='grid grid-cols-2 divide-x border-y py-3 text-xs'>
                <div className='pe-3'>
                  <div className='text-muted-foreground'>Orders</div>
                  <div className='mt-0.5 text-lg font-bold tabular-nums'>
                    62.2%
                  </div>
                </div>
                <div className='ps-3 text-end'>
                  <div className='text-muted-foreground'>Visits</div>
                  <div className='mt-0.5 text-lg font-bold tabular-nums'>
                    25.5%
                  </div>
                </div>
              </div>
              <div className='flex h-2.5 w-full gap-1 overflow-hidden rounded-full bg-muted'>
                <span
                  className='rounded-full bg-foreground'
                  style={{ width: '68%' }}
                />
                <span
                  className='rounded-full bg-foreground/35'
                  style={{ width: '32%' }}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-3'>
          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Sales by Countries
                </CardTitle>
                <CardDescription className='text-xs'>
                  Last 28 days
                </CardDescription>
              </div>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 text-xs'
                onClick={() => setCountriesOpen(true)}
              >
                View all
              </Button>
            </CardHeader>
            <CardContent className='divide-y'>
              {WEB_COUNTRIES.map((country) => (
                <div
                  key={country.code}
                  className='flex items-center justify-between py-2.5 first:pt-0 last:pb-0'
                >
                  <div className='flex items-center gap-2.5'>
                    <span className='flex size-7 items-center justify-center rounded-full border bg-muted/50 text-xs font-semibold'>
                      {country.code}
                    </span>
                    <div>
                      <div className='text-sm font-medium'>{country.label}</div>
                      <div
                        className={cn(
                          'text-xs tabular-nums',
                          country.positive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        )}
                      >
                        {country.delta} vs last month
                      </div>
                    </div>
                  </div>
                  <span className='text-sm font-semibold tabular-nums'>
                    {country.amount}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Total Earning
                </CardTitle>
                <CardDescription className='text-xs'>
                  of yearly earning goal
                </CardDescription>
              </div>
              <span className='rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-xs font-medium text-emerald-600 tabular-nums dark:text-emerald-400'>
                +24.2%
              </span>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='text-2xl font-bold tabular-nums'>83%</div>
              <div className='h-36 w-full'>
                <ResponsiveContainer width='100%' height='100%'>
                  <BarChart data={WEB_MONTHLY_EARNINGS}>
                    <XAxis
                      dataKey='month'
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar
                      isAnimationActive={false}
                      dataKey='revenue'
                      name='Revenue'
                      fill='var(--foreground)'
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      isAnimationActive={false}
                      dataKey='net'
                      name='Net'
                      fill='var(--foreground)'
                      fillOpacity={0.3}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className='space-y-1.5 border-t pt-2.5 text-xs'>
                <div className='flex items-center justify-between'>
                  <span className='text-muted-foreground'>Total Revenue</span>
                  <span className='font-semibold text-emerald-600 tabular-nums dark:text-emerald-400'>
                    +$12,480
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-muted-foreground'>Client Refunds</span>
                  <span className='font-semibold text-rose-600 tabular-nums dark:text-rose-400'>
                    -$390
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='pb-3'>
              <CardTitle className='text-base font-semibold'>
                Monthly Campaign State
              </CardTitle>
              <CardDescription className='text-xs'>
                8.5K social visitors
              </CardDescription>
            </CardHeader>
            <CardContent className='divide-y'>
              {WEB_CAMPAIGN_METRICS.map((m) => (
                <div
                  key={m.label}
                  className='flex items-center justify-between py-2.5 first:pt-0 last:pb-0'
                >
                  <span className='inline-flex items-center gap-2.5 text-sm font-medium'>
                    <span className='flex size-7 items-center justify-center rounded-md border bg-muted/40'>
                      <Mail className='size-3.5' aria-hidden='true' />
                    </span>
                    {m.label}
                  </span>
                  <div className='flex items-center gap-3 text-xs tabular-nums'>
                    <span className='font-semibold text-foreground'>
                      {m.value}
                    </span>
                    <span
                      className={cn(
                        'w-10 text-end font-medium',
                        m.positive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      )}
                    >
                      {m.delta}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className='shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
            <div>
              <CardTitle className='text-base font-semibold'>
                Top Landing Pages
              </CardTitle>
              <CardDescription className='text-xs'>
                Search conversion efficiency by pathname
              </CardDescription>
            </div>
            <div className='relative w-full sm:w-56'>
              <Search
                className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                aria-hidden='true'
              />
              <Input
                value={pageQuery}
                onChange={(e) => setPageQuery(e.target.value)}
                placeholder='Filter path...'
                aria-label='Filter landing pages'
                className='h-9 ps-8'
              />
            </div>
          </CardHeader>
          <CardContent className='px-0'>
            {filteredPages.length === 0 ? (
              <div className='px-6 pb-4'>
                <DataState
                  variant='filtered-empty'
                  title='No matching landing path'
                  description='Reset filter to inspect all top landing paths.'
                  actionLabel='Reset'
                  onAction={() => setPageQuery('')}
                />
              </div>
            ) : (
              <div className='overflow-x-auto border-t'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Path</TableHead>
                      <TableHead className='text-end'>Views</TableHead>
                      <TableHead className='text-end'>Bounce</TableHead>
                      <TableHead className='pe-6 text-end'>CVR</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPages.map((p) => (
                      <TableRow key={p.path}>
                        <TableCell className='ps-6'>
                          <span className='font-mono text-xs font-medium'>
                            {p.path}
                          </span>
                        </TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {p.views.toLocaleString('en-US')}
                        </TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {p.bounce}
                        </TableCell>
                        <TableCell className='pe-6 text-end font-semibold tabular-nums'>
                          {p.conv}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={ticketsOpen} onOpenChange={setTicketsOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Recent Support Queue</DialogTitle>
              <DialogDescription>
                Live website telemetry &amp; checkout support incidents.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-2 text-xs'>
              {WEB_SUPPORT_TICKETS.items.map((item) => (
                <div
                  key={item.id}
                  className='flex items-center justify-between gap-2 rounded-md border p-3'
                >
                  <div>
                    <div className='font-semibold'>
                      {item.id} · {item.subject}
                    </div>
                    <div className='text-muted-foreground'>{item.time}</div>
                  </div>
                  <StatusBadge
                    label={item.status}
                    tone={
                      item.status === 'Resolved'
                        ? 'success'
                        : item.status === 'In progress'
                          ? 'processing'
                          : 'warning'
                    }
                  />
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={countriesOpen} onOpenChange={setCountriesOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>All Countries Breakdown</DialogTitle>
              <DialogDescription>
                Top geographic segments ordered by attributed revenue.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-2 text-xs'>
              {WEB_COUNTRIES.map((c) => (
                <div
                  key={c.code}
                  className='flex items-center justify-between rounded-md border p-2.5'
                >
                  <span className='font-medium'>
                    {c.label} ({c.count.toLocaleString('en-US')} visits)
                  </span>
                  <span className='font-semibold tabular-nums'>{c.amount}</span>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}

export function AiAnalyticsDashboard() {
  const [period, setPeriod] = useState<AiPeriod>('7D')
  const [metric, setMetric] = useState<'tokensM' | 'cost'>('tokensM')
  const [memberQuery, setMemberQuery] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])

  const data = AI_PERIOD_METRICS[period]

  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase()
    if (!q) return data.members
    return data.members.filter(
      (m) =>
        m.member.toLowerCase().includes(q) || m.team.toLowerCase().includes(q)
    )
  }, [data.members, memberQuery])

  const memberColumns = useMemo<ColumnDef<AiMemberUsageRow>[]>(
    () => [
      {
        accessorKey: 'member',
        header: 'User',
        cell: ({ row }) => (
          <div className='flex items-center gap-2.5'>
            <Avatar className='size-7'>
              <AvatarImage
                src={row.original.avatar}
                alt={row.original.member}
              />
              <AvatarFallback>
                {getDisplayNameInitials(row.original.member)}
              </AvatarFallback>
            </Avatar>
            <span className='font-medium'>{row.original.member}</span>
          </div>
        ),
      },
      {
        accessorKey: 'team',
        header: 'Role',
        cell: ({ row }) => (
          <span className='text-muted-foreground'>{row.original.team}</span>
        ),
      },
      {
        accessorKey: 'calls',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Requests'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='text-end tabular-nums'>
            {row.original.calls.toLocaleString('en-US')}
          </div>
        ),
      },
      {
        accessorKey: 'tokensM',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Tokens Used'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='text-end tabular-nums'>
            {row.original.tokensM.toFixed(1)}M
          </div>
        ),
      },
      {
        accessorKey: 'costUsd',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Estimated Cost'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='text-end font-semibold tabular-nums'>
            ${row.original.costUsd.toFixed(2)}
          </div>
        ),
      },
      {
        accessorKey: 'changePct',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Change'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='text-end'>
            <StatusBadge
              label={`${row.original.changePct >= 0 ? '+' : ''}${row.original.changePct.toFixed(1)}%`}
              tone={row.original.changePct >= 0 ? 'success' : 'warning'}
            />
          </div>
        ),
      },
    ],
    []
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: filteredMembers,
    columns: memberColumns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const tickCount = 20

  const topKpis = [
    {
      title: 'Volume',
      sublabel: 'Total Tokens Generated',
      value: `${data.totalTokensM.toFixed(1)}M`,
      suffix: 'of 1,500M cap',
      filled: 14,
      icon: Cpu,
    },
    {
      title: 'Activity',
      sublabel: 'Total Interactions',
      value: data.requestsTotal.toLocaleString('en-US'),
      suffix: 'API calls',
      filled: 16,
      icon: MousePointerClick,
    },
    {
      title: 'Cost',
      sublabel: 'Estimated Cost',
      value: `$${data.spendUsd.toLocaleString('en-US')}`,
      suffix: 'blended spend',
      filled: 10,
      icon: Coins,
    },
    {
      title: 'Efficiency',
      sublabel: 'Cache Hit Rate',
      value: `${data.cacheHitPct}%`,
      suffix: 'of 80% target',
      filled: 14,
      icon: Globe,
    },
  ]

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>AI Analytics</h1>
            <p className='text-xs text-muted-foreground'>
              Token throughput, request velocity, model cost breakdown, and team
              attribution.
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <Tabs
              value={period}
              onValueChange={(v) => setPeriod(v as AiPeriod)}
            >
              <TabsList className='h-9'>
                <TabsTrigger value='24H' className='h-8 text-xs'>
                  Last 24h
                </TabsTrigger>
                <TabsTrigger value='7D' className='h-8 text-xs'>
                  7D
                </TabsTrigger>
                <TabsTrigger value='30D' className='h-8 text-xs'>
                  30D
                </TabsTrigger>
                <TabsTrigger value='90D' className='h-8 text-xs'>
                  90D
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button
              type='button'
              className='h-9 gap-1.5'
              onClick={() => {
                downloadCsv(
                  `volum-ai-usage-${period.toLowerCase()}.csv`,
                  ['member', 'team', 'calls', 'tokens_m', 'cost_usd', 'change'],
                  filteredMembers.map((m) => [
                    m.member,
                    m.team,
                    m.calls,
                    m.tokensM,
                    m.costUsd,
                    m.changePct,
                  ])
                )
                toast.success(
                  `Exported ${filteredMembers.length} member attribution rows (CSV).`
                )
              }}
            >
              <Download className='size-4' aria-hidden='true' />
              Export Report
            </Button>
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {topKpis.map((item) => (
            <Card key={item.title} className='shadow-none'>
              <CardContent className='space-y-3 pt-4 pb-4'>
                <div className='flex items-start justify-between gap-2'>
                  <div>
                    <div className='text-xs font-medium text-foreground'>
                      {item.title}
                    </div>
                    <div className='text-xs text-muted-foreground'>
                      {item.sublabel}
                    </div>
                  </div>
                </div>
                <div className='flex items-baseline gap-1.5'>
                  <span className='text-2xl font-bold tabular-nums'>
                    {item.value}
                  </span>
                  <span className='text-xs text-muted-foreground'>
                    {item.suffix}
                  </span>
                </div>
                <div className='flex gap-1' aria-hidden='true'>
                  {Array.from({ length: tickCount }).map((_, idx) => (
                    <span
                      key={idx}
                      className={cn(
                        'h-3 flex-1 rounded-xs',
                        idx < item.filled ? 'bg-foreground' : 'bg-muted'
                      )}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className='shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-2'>
            <div>
              <CardTitle className='text-base font-semibold'>
                Daily token consumption
              </CardTitle>
              <CardDescription className='text-xs'>
                Input and output volume across the active workspace
              </CardDescription>
            </div>
            <div className='flex flex-wrap items-center gap-3'>
              <div className='flex items-center gap-3 text-xs text-muted-foreground'>
                <span className='inline-flex items-center gap-1.5'>
                  <span
                    className='size-2 rounded-full bg-foreground'
                    aria-hidden='true'
                  />
                  Input
                </span>
                <span className='inline-flex items-center gap-1.5'>
                  <span
                    className='size-2 rounded-full bg-foreground/35'
                    aria-hidden='true'
                  />
                  Output
                </span>
              </div>
              <Tabs
                value={metric}
                onValueChange={(v) => setMetric(v as 'tokensM' | 'cost')}
              >
                <TabsList className='h-9'>
                  <TabsTrigger value='tokensM' className='h-8 text-xs'>
                    Tokens
                  </TabsTrigger>
                  <TabsTrigger value='cost' className='h-8 text-xs'>
                    Cost
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent>
            <div className='h-60 w-full'>
              <ResponsiveContainer width='100%' height='100%'>
                {metric === 'tokensM' ? (
                  <BarChart data={data.usageSeries}>
                    <CartesianGrid
                      vertical={false}
                      stroke='var(--border)'
                      strokeDasharray='3 3'
                    />
                    <XAxis
                      dataKey='day'
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `${v}M`}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar
                      isAnimationActive={false}
                      dataKey='inputM'
                      stackId='a'
                      name='Input (M)'
                      fill='var(--foreground)'
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      isAnimationActive={false}
                      dataKey='outputM'
                      stackId='a'
                      name='Output (M)'
                      fill='var(--foreground)'
                      fillOpacity={0.35}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                ) : (
                  <BarChart data={data.costBreakdown}>
                    <CartesianGrid
                      vertical={false}
                      stroke='var(--border)'
                      strokeDasharray='3 3'
                    />
                    <XAxis
                      dataKey='day'
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `$${v}`}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar
                      isAnimationActive={false}
                      dataKey='inputUsd'
                      stackId='c'
                      name='Input ($)'
                      fill='var(--foreground)'
                    />
                    <Bar
                      isAnimationActive={false}
                      dataKey='outputUsd'
                      stackId='c'
                      name='Output ($)'
                      fill='var(--foreground)'
                      fillOpacity={0.35}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className='grid gap-4 lg:grid-cols-3'>
          <Card className='shadow-none'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base font-semibold'>
                Additional Tokens
              </CardTitle>
              <CardDescription className='text-xs'>
                Cached &amp; RAG expansion: +{data.additionalTokensM}M
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='h-40 w-full'>
                <ResponsiveContainer width='100%' height='100%'>
                  <BarChart data={data.usageSeries}>
                    <XAxis
                      dataKey='day'
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar
                      isAnimationActive={false}
                      dataKey='outputM'
                      name='Additional (M)'
                      fill='var(--foreground)'
                      fillOpacity={0.75}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base font-semibold'>
                Usage by Model
              </CardTitle>
              <CardDescription className='text-xs'>
                Provider mix across workspace endpoints
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-3 pt-2'>
              {data.models.map((m, idx) => (
                <div key={m.name} className='space-y-1 text-xs'>
                  <div className='flex items-center justify-between'>
                    <span className='inline-flex items-center gap-2 font-medium'>
                      <span
                        className={cn(
                          'size-2 rounded-full',
                          DOT_TONES[idx % 4]
                        )}
                        aria-hidden='true'
                      />
                      {m.name}
                    </span>
                    <span className='text-muted-foreground tabular-nums'>
                      {m.tokensM}M ·{' '}
                      <strong className='text-foreground'>{m.share}%</strong>
                    </span>
                  </div>
                  <div className='h-1.5 w-full overflow-hidden rounded-full bg-muted'>
                    <div
                      className='h-full rounded-full bg-foreground'
                      style={{ width: `${m.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base font-semibold'>
                Top Regions
              </CardTitle>
              <CardDescription className='text-xs'>
                Requests routed by geographic region
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-2 pt-2'>
              {AI_TOP_COUNTRIES.map((c) => (
                <div
                  key={c.code}
                  className='relative flex items-center justify-between overflow-hidden rounded-md border px-3 py-2 text-xs'
                >
                  <div
                    className='absolute inset-y-0 start-0 bg-muted/60'
                    style={{ width: `${c.pct}%` }}
                    aria-hidden='true'
                  />
                  <span className='relative font-medium'>
                    {c.code} · {c.country}
                  </span>
                  <span className='relative font-semibold tabular-nums'>
                    {c.count}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-3'>
          <Card className='shadow-none'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base font-semibold'>
                Cost Breakdown
              </CardTitle>
              <CardDescription className='text-xs'>
                Share of total model spend
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='relative mx-auto h-36 w-full max-w-44'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={data.models}
                      dataKey='costUsd'
                      nameKey='name'
                      innerRadius={46}
                      outerRadius={64}
                      paddingAngle={3}
                      isAnimationActive={false}
                    >
                      {data.models.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill='var(--foreground)'
                          fillOpacity={MONO_OPACITIES[idx % 4]}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
                <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center'>
                  <span className='text-base font-bold tabular-nums'>
                    ${data.spendUsd.toLocaleString('en-US')}
                  </span>
                  <span className='text-xs text-muted-foreground'>Total</span>
                </div>
              </div>
              <div className='space-y-1.5 border-t pt-2.5 text-xs'>
                {data.models.map((m, idx) => (
                  <div
                    key={m.name}
                    className='flex items-center justify-between'
                  >
                    <span className='inline-flex items-center gap-2'>
                      <span
                        className={cn(
                          'size-2 rounded-full',
                          DOT_TONES[idx % 4]
                        )}
                        aria-hidden='true'
                      />
                      {m.name}
                    </span>
                    <span className='font-semibold tabular-nums'>
                      ${m.costUsd} ({m.share}%)
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base font-semibold'>
                Token Usage
              </CardTitle>
              <CardDescription className='text-xs'>
                <span className='font-medium text-emerald-600 dark:text-emerald-400'>
                  +8.3% vs last period
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='text-2xl font-bold tabular-nums'>
                {(data.totalTokensM / data.usageSeries.length).toFixed(1)}M avg
              </div>
              <div className='h-44 w-full'>
                <ResponsiveContainer width='100%' height='100%'>
                  <AreaChart data={data.usageSeries}>
                    <CartesianGrid
                      vertical={false}
                      stroke='var(--border)'
                      strokeDasharray='3 3'
                    />
                    <XAxis
                      dataKey='day'
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Area
                      type='monotone'
                      isAnimationActive={false}
                      dataKey='tokensM'
                      name='Tokens (M)'
                      stroke='var(--foreground)'
                      strokeWidth={2}
                      fill='var(--foreground)'
                      fillOpacity={0.08}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base font-semibold'>
                Model usage comparison
              </CardTitle>
              <CardDescription className='text-xs'>
                Team quota vs internal benchmark
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-3.5 pt-2'>
              {AI_MODEL_COMPARISON.map((row) => (
                <div key={row.model} className='space-y-1.5 text-xs'>
                  <div className='flex items-center justify-between'>
                    <span className='font-medium'>{row.model}</span>
                    <span className='text-muted-foreground'>{row.delta}</span>
                  </div>
                  <div className='relative h-2 w-full overflow-hidden rounded-full bg-muted'>
                    <div
                      className='h-full rounded-full bg-foreground'
                      style={{ width: `${row.teamPct}%` }}
                    />
                    <span
                      className='absolute inset-y-0 w-0.5 bg-foreground/60'
                      style={{ left: `${row.benchmarkPct}%` }}
                      aria-hidden='true'
                    />
                  </div>
                  <div className='flex items-center justify-between text-muted-foreground'>
                    <span>Team {row.teamPct}%</span>
                    <span>Benchmark {row.benchmarkPct}%</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className='shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
            <div>
              <CardTitle className='text-base font-semibold'>
                Member usage
              </CardTitle>
              <CardDescription className='text-xs'>
                Top contributors by token volume
              </CardDescription>
            </div>
            <div className='relative w-full sm:w-56'>
              <Search
                className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                aria-hidden='true'
              />
              <Input
                value={memberQuery}
                onChange={(e) => setMemberQuery(e.target.value)}
                placeholder='Search members...'
                aria-label='Filter AI member usage'
                className='h-9 ps-8'
              />
            </div>
          </CardHeader>
          <CardContent className='px-0'>
            {filteredMembers.length === 0 ? (
              <div className='px-6 pb-4'>
                <DataState
                  variant='filtered-empty'
                  title='No matching AI team members'
                  description='Reset search query to inspect full engineering attribution.'
                  actionLabel='Show all members'
                  onAction={() => setMemberQuery('')}
                />
              </div>
            ) : (
              <div className='overflow-x-auto border-t'>
                <Table>
                  <TableHeader>
                    {table.getHeaderGroups().map((hg) => (
                      <TableRow key={hg.id}>
                        {hg.headers.map((header) => (
                          <TableHead
                            key={header.id}
                            className={cn(
                              'px-2',
                              header.id === 'member' && 'ps-6',
                              header.id === 'changePct' && 'pe-6'
                            )}
                          >
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                          </TableHead>
                        ))}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <TableBody>
                    {table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            className={cn(
                              'px-2',
                              cell.column.id === 'member' && 'ps-6',
                              cell.column.id === 'changePct' && 'pe-6'
                            )}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </Main>
    </>
  )
}
