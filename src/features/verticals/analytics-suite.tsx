import { useMemo, useRef, useState } from 'react'
import { differenceInCalendarDays } from 'date-fns'
import { Link } from '@tanstack/react-router'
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
  Eye,
  FileArchive,
  FileText,
  Film,
  Globe,
  HardDrive,
  Image as ImageIcon,
  MoreHorizontal,
  MousePointerClick,
  Pencil,
  Search,
  Sparkles,
  Ticket,
  Trash2,
  TrendingUp,
  Upload,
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
import { downloadCsv, downloadRawCsv } from '@/lib/csv'
import { createDummyImage } from '@/lib/dummy-image'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BarList } from '@/components/dashboard/bar-list'
import { ChartCard } from '@/components/dashboard/chart-card'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { DataTableColumnHeader } from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  AI_PERIOD_METRICS,
  type AiMemberUsageRow,
  type AiPeriod,
  CRYPTO_COINS,
  CRYPTO_FUNDING_ACCOUNTS,
  CRYPTO_PORTFOLIO_DELTAS,
  CRYPTO_SERIES,
  INITIAL_RECENT_FILES,
  type RecentStorageFile,
  STORAGE_QUOTA,
  STORAGE_TRANSFERS_BY_PERIOD,
  USER_UPLOAD_ACTIVITY,
  WEB_ACQUISITION,
  WEB_COUNTRIES,
  WEB_DAILY_SALES_SERIES,
  WEB_EARNING_REPORTS,
  WEB_SALES_OVERVIEW,
  WEB_SUPPORT_TICKETS,
  WEB_TOP_PAGES,
  WEB_TRAFFIC_SERIES,
} from './analytics-data'

const WEB_CAMPAIGN_STATES = [
  { label: 'Organic SEO Drip', value: '14,280 clicks · +18%', pct: 84 },
  { label: 'Product Hunt Launch', value: '8,410 clicks · +31%', pct: 68 },
  { label: 'Developer Newsletter', value: '5,920 clicks · +12%', pct: 52 },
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
  const [drilldown, setDrilldown] = useState<
    'earnings' | 'sales' | 'tickets' | null
  >(null)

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
      })),
    [scaleFactor]
  )

  const scaledAcquisition = useMemo(
    () =>
      WEB_ACQUISITION.map((item) => ({
        ...item,
        value: Math.round(item.value * scaleFactor),
      })),
    [scaleFactor]
  )

  const scaledEarnings = useMemo(
    () =>
      WEB_EARNING_REPORTS.map((row) => ({
        day: row.day,
        earnings: Math.round(row.earnings * scaleFactor),
        profit: Math.round(row.profit * scaleFactor),
        expense: Math.round(row.expense * scaleFactor),
      })),
    [scaleFactor]
  )

  const scaledDailySales = useMemo(
    () =>
      WEB_DAILY_SALES_SERIES.map((row) => ({
        day: row.day,
        sales: Math.round(row.sales * scaleFactor),
      })),
    [scaleFactor]
  )

  const scaledCountries = useMemo(
    () =>
      WEB_COUNTRIES.map((country) => ({
        label: country.label,
        valueLabel: Math.round(country.count * scaleFactor).toLocaleString(
          'en-US'
        ),
        percent: country.percent,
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
  const scaledBounceRate = `${Math.max(
    24.2,
    Math.min(46.5, 34.8 - (scaleFactor - 1) * 3.2)
  ).toFixed(1)}%`
  const scaledDurationSeconds = Math.round(252 * (0.9 + scaleFactor * 0.1))
  const scaledDuration = `${Math.floor(scaledDurationSeconds / 60)}m ${
    scaledDurationSeconds % 60
  }s`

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

  const totalEarningScaled = Math.round(
    WEB_SALES_OVERVIEW.totalEarning * scaleFactor
  )
  const avgDailySalesScaled = Math.round(
    WEB_SALES_OVERVIEW.avgDailySales * scaleFactor
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Website Analytics'
          description='Sessions, conversion velocity, earning reports, support SLAs, and campaign attribution.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <DateRangePicker value={range} onChange={setRange} />
              <Button
                type='button'
                variant='outline'
                className='h-9 gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-website-analytics.csv',
                    ['path', 'views', 'bounce', 'conv'],
                    filteredPages.map((p) => [
                      p.path,
                      p.views,
                      p.bounce,
                      p.conv,
                    ])
                  )
                  toast.success('Exported website analytics report (CSV).')
                }}
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
            </div>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Sessions'
            value={totalSessions.toLocaleString('en-US')}
            delta='+14.2% vs prior period'
            deltaTone='positive'
            icon={<Globe className='size-4' />}
          />
          <KpiCard
            title='Bounce Rate'
            value={scaledBounceRate}
            delta='-2.6 pts improvement'
            deltaTone='positive'
            icon={<Activity className='size-4' />}
          />
          <KpiCard
            title='Avg. Duration'
            value={scaledDuration}
            delta='+24s time on site'
            deltaTone='positive'
            icon={<Clock className='size-4' />}
          />
          <KpiCard
            title='Goal Conversions'
            value={totalConversions.toLocaleString('en-US')}
            delta='2.98% blended CVR'
            deltaTone='positive'
            icon={<MousePointerClick className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-7'>
            <ChartCard
              title={
                chartMetric === 'sessions'
                  ? 'Daily Website Sessions'
                  : 'Daily Goal Conversions'
              }
              description='Traffic volume and goal completions across active dates'
              caption='Area chart showing daily website sessions or conversions over the selected window'
              action={
                <Tabs
                  value={chartMetric}
                  onValueChange={(v) =>
                    setChartMetric(v as 'sessions' | 'conversions')
                  }
                >
                  <TabsList className='h-7'>
                    <TabsTrigger value='sessions' className='px-2 text-xs'>
                      Sessions
                    </TabsTrigger>
                    <TabsTrigger value='conversions' className='px-2 text-xs'>
                      Conversions
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              }
            >
              <ResponsiveContainer width='100%' height={250}>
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
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--popover-foreground)',
                    }}
                  />
                  <Area
                    isAnimationActive={false}
                    type='monotone'
                    dataKey={chartMetric}
                    stroke='var(--primary)'
                    fill='var(--primary)'
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-5'>
            <ChartCard
              title='Acquisition Channels'
              description='Traffic origin distribution'
              caption='Donut chart breaking down sessions across organic search, direct, referral, and paid social'
            >
              <div className='flex flex-col items-center gap-4 sm:flex-row'>
                <div className='h-[190px] w-full max-w-[190px]'>
                  <ResponsiveContainer width='100%' height={190}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={scaledAcquisition}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={50}
                        outerRadius={76}
                        paddingAngle={3}
                      >
                        {scaledAcquisition.map((c) => (
                          <Cell key={c.name} fill={c.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--popover)',
                          borderColor: 'var(--border)',
                          borderRadius: 'var(--radius)',
                          color: 'var(--popover-foreground)',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className='w-full space-y-2 text-xs'>
                  {scaledAcquisition.map((item) => (
                    <li
                      key={item.name}
                      className='flex items-center justify-between gap-2'
                    >
                      <span className='flex items-center gap-2 text-muted-foreground'>
                        <span
                          className='size-2.5 rounded-full'
                          style={{ backgroundColor: item.fill }}
                          aria-hidden='true'
                        />
                        {item.name}
                      </span>
                      <span className='font-medium tabular-nums'>
                        {item.value.toLocaleString('en-US')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-6'>
            <ChartCard
              title='Earning Reports'
              description={`Net profit and operating margin · $${totalEarningScaled.toLocaleString('en-US')}`}
              caption='Grouped bar chart of daily gross earnings and net profit'
              action={
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  className='h-7 text-xs'
                  onClick={() => setDrilldown('earnings')}
                >
                  View all
                </Button>
              }
            >
              <ResponsiveContainer width='100%' height={210}>
                <BarChart data={scaledEarnings}>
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
                    tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--popover-foreground)',
                    }}
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey='earnings'
                    name='Earnings'
                    fill='var(--primary)'
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey='profit'
                    name='Profit'
                    fill='var(--chart-2)'
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-6'>
            <ChartCard
              title='Average Daily Sales'
              description={`Total Earning $${totalEarningScaled.toLocaleString('en-US')} · Avg $${avgDailySalesScaled.toLocaleString('en-US')}/day`}
              caption='Area chart showing daily direct checkout sales trend'
              action={
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  className='h-7 text-xs'
                  onClick={() => setDrilldown('sales')}
                >
                  View all
                </Button>
              }
            >
              <ResponsiveContainer width='100%' height={210}>
                <AreaChart data={scaledDailySales}>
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
                    tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--popover-foreground)',
                    }}
                  />
                  <Area
                    isAnimationActive={false}
                    type='monotone'
                    dataKey='sales'
                    name='Daily Sales'
                    stroke='var(--chart-3)'
                    fill='var(--chart-3)'
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-6'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Sales Overview
                </CardTitle>
                <CardDescription className='text-xs'>
                  Checkout order conversion vs landing visits
                </CardDescription>
              </div>
              <Badge variant='secondary' className='tabular-nums'>
                +18.2% MoM
              </Badge>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-2 gap-4 text-sm'>
                <div className='rounded-md border p-3'>
                  <div className='text-xs text-muted-foreground'>Orders</div>
                  <div className='mt-1 text-lg font-bold tabular-nums'>
                    {WEB_SALES_OVERVIEW.ordersPct}%
                  </div>
                  <div className='text-xs text-muted-foreground tabular-nums'>
                    {Math.round(
                      WEB_SALES_OVERVIEW.ordersCount * scaleFactor
                    ).toLocaleString('en-US')}{' '}
                    completed
                  </div>
                </div>
                <div className='rounded-md border p-3'>
                  <div className='text-xs text-muted-foreground'>Visits</div>
                  <div className='mt-1 text-lg font-bold tabular-nums'>
                    {WEB_SALES_OVERVIEW.visitsPct}%
                  </div>
                  <div className='text-xs text-muted-foreground tabular-nums'>
                    {Math.round(
                      WEB_SALES_OVERVIEW.visitsCount * scaleFactor
                    ).toLocaleString('en-US')}{' '}
                    browsing
                  </div>
                </div>
              </div>
              <Progress value={WEB_SALES_OVERVIEW.ordersPct} className='h-2' />
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-6'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <div className='flex items-center gap-2'>
                <Ticket className='size-4 text-muted-foreground' />
                <div>
                  <CardTitle className='text-base font-semibold'>
                    Support Tickets
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Last 7 days customer reliability & response SLA
                  </CardDescription>
                </div>
              </div>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='h-7 text-xs'
                onClick={() => setDrilldown('tickets')}
              >
                View all
              </Button>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='grid grid-cols-3 gap-2 text-xs'>
                <div className='rounded-md border p-2.5'>
                  <span className='text-muted-foreground'>New Tickets</span>
                  <div className='mt-0.5 text-base font-bold tabular-nums'>
                    {WEB_SUPPORT_TICKETS.newTickets}
                  </div>
                </div>
                <div className='rounded-md border p-2.5'>
                  <span className='text-muted-foreground'>Open Queue</span>
                  <div className='mt-0.5 text-base font-bold tabular-nums'>
                    {WEB_SUPPORT_TICKETS.openTickets}
                  </div>
                </div>
                <div className='rounded-md border p-2.5'>
                  <span className='text-muted-foreground'>Response Time</span>
                  <div className='mt-0.5 text-base font-bold tabular-nums'>
                    {WEB_SUPPORT_TICKETS.responseTime}
                  </div>
                </div>
              </div>
              <div className='space-y-1 text-xs'>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground'>
                    SLA Resolved within 1h
                  </span>
                  <span className='font-semibold tabular-nums'>
                    {WEB_SUPPORT_TICKETS.resolvedPct}%
                  </span>
                </div>
                <Progress
                  value={WEB_SUPPORT_TICKETS.resolvedPct}
                  className='h-1.5'
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-6'>
            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Top Landing Pages
              </CardTitle>
              <div className='relative w-44 sm:w-52'>
                <Search
                  className='pointer-events-none absolute start-2.5 top-2 size-3.5 text-muted-foreground'
                  aria-hidden='true'
                />
                <Input
                  value={pageQuery}
                  onChange={(e) => setPageQuery(e.target.value)}
                  placeholder='Filter path...'
                  aria-label='Filter landing pages'
                  className='h-8 ps-8 text-xs'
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
                <div className='overflow-x-auto'>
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
                          <TableCell className='ps-6 font-mono text-xs font-medium'>
                            {p.path}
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

          <Card className='min-w-0 shadow-none lg:col-span-3'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Top Countries
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BarList items={scaledCountries} />
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-3'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Monthly Campaigns
              </CardTitle>
              <TrendingUp
                className='size-4 text-emerald-500'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-3'>
              {WEB_CAMPAIGN_STATES.map((c) => (
                <div key={c.label} className='space-y-1 text-xs'>
                  <div className='flex justify-between gap-2'>
                    <span className='font-medium'>{c.label}</span>
                    <span className='text-muted-foreground tabular-nums'>
                      {c.pct}%
                    </span>
                  </div>
                  <Progress value={c.pct} className='h-1.5' />
                  <p className='text-[11px] text-muted-foreground'>{c.value}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </Main>

      <Dialog
        open={Boolean(drilldown)}
        onOpenChange={(open) => {
          if (!open) setDrilldown(null)
        }}
      >
        <DialogContent className='sm:max-w-lg'>
          <DialogHeader>
            <DialogTitle>
              {drilldown === 'earnings'
                ? 'Weekly Earning Breakdown'
                : drilldown === 'sales'
                  ? 'Daily Checkout Sales Ledger'
                  : 'Recent Support Tickets'}
            </DialogTitle>
            <DialogDescription>
              {drilldown === 'earnings'
                ? 'Daily revenue, gross profit, and infrastructure expense across the active window.'
                : drilldown === 'sales'
                  ? 'Daily checkout sales volume contributing to Total Earning.'
                  : 'Latest escalation items handled by web platform support.'}
            </DialogDescription>
          </DialogHeader>
          {drilldown === 'earnings' && (
            <div className='space-y-2 text-xs'>
              {scaledEarnings.map((row) => (
                <div
                  key={row.day}
                  className='flex items-center justify-between rounded-md border px-3 py-2'
                >
                  <span className='font-semibold'>{row.day}</span>
                  <span className='text-muted-foreground tabular-nums'>
                    Gross ${row.earnings.toLocaleString('en-US')} · Profit $
                    {row.profit.toLocaleString('en-US')} · Expense $
                    {row.expense.toLocaleString('en-US')}
                  </span>
                </div>
              ))}
            </div>
          )}
          {drilldown === 'sales' && (
            <div className='space-y-2 text-xs'>
              {scaledDailySales.map((row) => (
                <div
                  key={row.day}
                  className='flex items-center justify-between rounded-md border px-3 py-2'
                >
                  <span className='font-semibold'>{row.day}</span>
                  <span className='font-medium tabular-nums'>
                    ${row.sales.toLocaleString('en-US')}
                  </span>
                </div>
              ))}
            </div>
          )}
          {drilldown === 'tickets' && (
            <div className='space-y-2 text-xs'>
              {WEB_SUPPORT_TICKETS.items.map((tck) => (
                <div
                  key={tck.id}
                  className='flex items-center justify-between gap-2 rounded-md border px-3 py-2'
                >
                  <div>
                    <div className='font-semibold'>
                      {tck.id} · {tck.subject}
                    </div>
                    <div className='text-muted-foreground'>{tck.time}</div>
                  </div>
                  <Badge variant='secondary'>{tck.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

export function AiAnalyticsDashboard() {
  const [period, setPeriod] = useState<AiPeriod>('7D')
  const [metric, setMetric] = useState<'tokensM' | 'cost'>('tokensM')
  const [teamFilter, setTeamFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [detailModal, setDetailModal] = useState<
    'requests' | 'cost' | 'models' | null
  >(null)

  const dataset = AI_PERIOD_METRICS[period]
  const teams = useMemo(
    () => [...new Set(dataset.members.map((m) => m.team))],
    [dataset.members]
  )

  const filteredMembers = useMemo(
    () =>
      dataset.members.filter(
        (m) =>
          (teamFilter === 'all' || m.team === teamFilter) &&
          (m.member.toLowerCase().includes(query.toLowerCase()) ||
            m.team.toLowerCase().includes(query.toLowerCase()))
      ),
    [dataset.members, teamFilter, query]
  )

  const memberColumns = useMemo<ColumnDef<AiMemberUsageRow>[]>(
    () => [
      {
        accessorKey: 'member',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Member' />
        ),
        cell: ({ row }) => (
          <span className='font-medium'>{row.original.member}</span>
        ),
      },
      {
        accessorKey: 'team',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Team' />
        ),
      },
      {
        accessorKey: 'calls',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Requests' />
        ),
        cell: ({ row }) => (
          <span className='tabular-nums'>
            {row.original.calls.toLocaleString('en-US')}
          </span>
        ),
      },
      {
        accessorKey: 'tokensM',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Tokens Used' />
        ),
        cell: ({ row }) => (
          <span className='tabular-nums'>
            {row.original.tokensM.toFixed(1)}M
          </span>
        ),
      },
      {
        accessorKey: 'costUsd',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Estimated Cost' />
        ),
        cell: ({ row }) => (
          <span className='font-semibold tabular-nums'>
            ${row.original.costUsd.toFixed(2)}
          </span>
        ),
      },
      {
        accessorKey: 'changePct',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Change' />
        ),
        cell: ({ row }) => (
          <StatusBadge
            label={`${row.original.changePct >= 0 ? '+' : ''}${row.original.changePct.toFixed(1)}%`}
            tone={row.original.changePct >= 0 ? 'success' : 'warning'}
          />
        ),
      },
    ],
    []
  )

  const table = useReactTable({
    data: filteredMembers,
    columns: memberColumns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='AI Telemetry & Cost'
          description='Token throughput, request velocity, model cost breakdown, and member attribution.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <Tabs
                value={period}
                onValueChange={(v) => setPeriod(v as AiPeriod)}
              >
                <TabsList>
                  <TabsTrigger value='24H'>Last 24h</TabsTrigger>
                  <TabsTrigger value='7D'>7D</TabsTrigger>
                  <TabsTrigger value='30D'>30D</TabsTrigger>
                  <TabsTrigger value='90D'>90D</TabsTrigger>
                </TabsList>
              </Tabs>
              <Tabs
                value={metric}
                onValueChange={(v) => setMetric(v as 'tokensM' | 'cost')}
              >
                <TabsList>
                  <TabsTrigger value='tokensM'>Tokens (M)</TabsTrigger>
                  <TabsTrigger value='cost'>Spend (USD)</TabsTrigger>
                </TabsList>
              </Tabs>
              <Button
                type='button'
                variant='outline'
                className='h-9 gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-ai-usage-demo.csv',
                    [
                      'member',
                      'team',
                      'requests',
                      'tokens_m',
                      'cost_usd',
                      'change_pct',
                    ],
                    filteredMembers.map((m) => [
                      m.member,
                      m.team,
                      m.calls,
                      m.tokensM,
                      m.costUsd.toFixed(2),
                      `${m.changePct}%`,
                    ])
                  )
                  toast.success('Exported AI member usage (CSV).')
                }}
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
            </div>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'>
          <KpiCard
            title={`Total Tokens (${period})`}
            value={`${dataset.totalTokensM.toFixed(1)}M`}
            delta='+18.2% inference volume'
            deltaTone='positive'
            icon={<Cpu className='size-4' />}
          />
          <KpiCard
            title='Additional Tokens'
            value={`${dataset.additionalTokensM.toFixed(1)}M`}
            delta='Tool & RAG expansion'
            deltaTone='neutral'
            icon={<Sparkles className='size-4' />}
          />
          <KpiCard
            title='Estimated Spend'
            value={`$${dataset.spendUsd.toLocaleString('en-US')}.00`}
            delta='$1.19 blended / 100k tokens'
            deltaTone='neutral'
            icon={<Coins className='size-4' />}
          />
          <KpiCard
            title='API Requests'
            value={dataset.requestsTotal.toLocaleString('en-US')}
            delta='99.94% router uptime'
            deltaTone='positive'
            icon={<Globe className='size-4' />}
          />
          <KpiCard
            title='Median Latency'
            value={`${dataset.medianLatencyMs} ms`}
            delta='-95 ms vs prior sprint'
            deltaTone='positive'
            icon={<Clock className='size-4' />}
          />
          <KpiCard
            title='Cache Hit Ratio'
            value={`${dataset.cacheHitPct}%`}
            delta='Prompt prefix caching active'
            deltaTone='positive'
            icon={<Activity className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-7'>
            <ChartCard
              title={
                metric === 'tokensM'
                  ? `Token Volume (${period} Millions)`
                  : `Model Spend (${period} USD)`
              }
              description='Grouped telemetry across hosted & local model routers'
              caption='Area chart of AI token throughput and cost'
            >
              <ResponsiveContainer width='100%' height={240}>
                <AreaChart data={dataset.usageSeries}>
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
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--popover-foreground)',
                    }}
                  />
                  <Area
                    isAnimationActive={false}
                    type='monotone'
                    dataKey={metric}
                    stroke='var(--primary)'
                    fill='var(--primary)'
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-5'>
            <ChartCard
              title='Usage by Model Provider'
              description='Token share across active endpoints'
              caption='Donut chart breaking down AI usage share across Gemini, Claude, GPT, and Llama'
            >
              <div className='flex flex-col items-center gap-4 sm:flex-row'>
                <div className='h-[190px] w-full max-w-[190px]'>
                  <ResponsiveContainer width='100%' height={190}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={dataset.models}
                        dataKey='share'
                        nameKey='name'
                        innerRadius={50}
                        outerRadius={76}
                        paddingAngle={3}
                      >
                        {dataset.models.map((m) => (
                          <Cell key={m.name} fill={m.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--popover)',
                          borderColor: 'var(--border)',
                          borderRadius: 'var(--radius)',
                          color: 'var(--popover-foreground)',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className='w-full space-y-2 text-xs'>
                  {dataset.models.map((m) => (
                    <li
                      key={m.name}
                      className='flex items-center justify-between gap-2'
                    >
                      <span className='flex items-center gap-2 text-muted-foreground'>
                        <span
                          className='size-2.5 rounded-full'
                          style={{ backgroundColor: m.fill }}
                          aria-hidden='true'
                        />
                        {m.name}
                      </span>
                      <span className='font-medium tabular-nums'>
                        {m.share}% ({m.tokensM}M)
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-4'>
            <ChartCard
              title='Requests Volume'
              description='Successful API completions per bucket'
              caption='Bar chart of inference requests across the selected timeframe'
              action={
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  className='h-7 text-xs'
                  onClick={() => setDetailModal('requests')}
                >
                  View full breakdown
                </Button>
              }
            >
              <ResponsiveContainer width='100%' height={200}>
                <BarChart data={dataset.usageSeries}>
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
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--popover-foreground)',
                    }}
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey='requests'
                    name='Requests'
                    fill='var(--chart-2)'
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-4'>
            <ChartCard
              title='Cost Breakdown'
              description='Input, output, and cached token spend'
              caption='Stacked bar chart of daily model spend split by input, output, and cached tokens'
              action={
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  className='h-7 text-xs'
                  onClick={() => setDetailModal('cost')}
                >
                  View full breakdown
                </Button>
              }
            >
              <ResponsiveContainer width='100%' height={200}>
                <BarChart data={dataset.costBreakdown}>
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
                    unit='$'
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--popover-foreground)',
                    }}
                  />
                  <Bar
                    isAnimationActive={false}
                    stackId='spend'
                    dataKey='inputUsd'
                    name='Input ($)'
                    fill='var(--chart-1)'
                  />
                  <Bar
                    isAnimationActive={false}
                    stackId='spend'
                    dataKey='outputUsd'
                    name='Output ($)'
                    fill='var(--chart-3)'
                  />
                  <Bar
                    isAnimationActive={false}
                    stackId='spend'
                    dataKey='cachedUsd'
                    name='Cached ($)'
                    fill='var(--chart-4)'
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-4'>
            <ChartCard
              title='Model Usage Comparison'
              description='Token consumption & latency per endpoint'
              caption='Bar chart comparing tokens in millions across Gemini, Claude, GPT, and Llama'
              action={
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  className='h-7 text-xs'
                  onClick={() => setDetailModal('models')}
                >
                  View data table
                </Button>
              }
            >
              <ResponsiveContainer width='100%' height={200}>
                <BarChart data={dataset.models}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='name'
                    stroke='var(--muted-foreground)'
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke='var(--muted-foreground)'
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--popover-foreground)',
                    }}
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey='tokensM'
                    name='Tokens (M)'
                    radius={[4, 4, 0, 0]}
                  >
                    {dataset.models.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
            <CardTitle className='text-base font-semibold'>
              Member Token Attribution
            </CardTitle>
            <div className='flex flex-wrap items-center gap-2'>
              <Select value={teamFilter} onValueChange={setTeamFilter}>
                <SelectTrigger
                  aria-label='Filter AI team'
                  className='h-8 w-36 text-xs'
                >
                  <SelectValue placeholder='All teams' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All teams</SelectItem>
                  {teams.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Filter team or member...'
                aria-label='Filter AI member usage'
                className='h-8 w-52'
              />
            </div>
          </CardHeader>
          <CardContent className='px-0'>
            {filteredMembers.length === 0 ? (
              <div className='px-6 pb-4'>
                <DataState
                  variant='filtered-empty'
                  title='No matching AI team members'
                  description='Clear the team or member query to inspect usage attribution.'
                  actionLabel='Reset filters'
                  onAction={() => {
                    setTeamFilter('all')
                    setQuery('')
                  }}
                />
              </div>
            ) : (
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <TableHead
                            key={header.id}
                            className='first:ps-6 last:pe-6'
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
                      <TableRow key={row.original.id}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            className='first:ps-6 last:pe-6'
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

      <Dialog
        open={Boolean(detailModal)}
        onOpenChange={(open) => {
          if (!open) setDetailModal(null)
        }}
      >
        <DialogContent className='sm:max-w-lg'>
          <DialogHeader>
            <DialogTitle>
              {detailModal === 'requests'
                ? `Request & Latency Breakdown (${period})`
                : detailModal === 'cost'
                  ? `Token Cost Attribution (${period})`
                  : `Model Performance Table (${period})`}
            </DialogTitle>
            <DialogDescription>
              Grouped telemetry snapshots for the active reporting period.
            </DialogDescription>
          </DialogHeader>
          {detailModal === 'requests' && (
            <div className='space-y-2 text-xs'>
              {dataset.usageSeries.map((row) => (
                <div
                  key={row.day}
                  className='flex items-center justify-between rounded-md border px-3 py-2'
                >
                  <span className='font-semibold'>{row.day}</span>
                  <span className='text-muted-foreground tabular-nums'>
                    {row.requests.toLocaleString('en-US')} requests ·{' '}
                    {row.latencyMs} ms median
                  </span>
                </div>
              ))}
            </div>
          )}
          {detailModal === 'cost' && (
            <div className='space-y-2 text-xs'>
              {dataset.costBreakdown.map((row) => (
                <div
                  key={row.day}
                  className='flex items-center justify-between rounded-md border px-3 py-2'
                >
                  <span className='font-semibold'>{row.day}</span>
                  <span className='text-muted-foreground tabular-nums'>
                    Input ${row.inputUsd} · Output ${row.outputUsd} · Cached $
                    {row.cachedUsd}
                  </span>
                </div>
              ))}
            </div>
          )}
          {detailModal === 'models' && (
            <div className='overflow-x-auto rounded-md border'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Model</TableHead>
                    <TableHead className='text-end'>Tokens</TableHead>
                    <TableHead className='text-end'>Latency</TableHead>
                    <TableHead className='text-end'>Spend</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dataset.models.map((m) => (
                    <TableRow key={m.name}>
                      <TableCell className='font-medium'>{m.name}</TableCell>
                      <TableCell className='text-end tabular-nums'>
                        {m.tokensM}M
                      </TableCell>
                      <TableCell className='text-end tabular-nums'>
                        {m.avgLatencyMs} ms
                      </TableCell>
                      <TableCell className='text-end font-semibold tabular-nums'>
                        ${m.costUsd}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

const STORAGE_CATEGORY_ICONS = [Film, ImageIcon, FileArchive, FileText]

function getPreviewVariant(type: RecentStorageFile['type']) {
  if (type === 'Video') return 'video' as const
  if (type === 'Archive') return 'archive' as const
  if (type === 'Design') return 'design' as const
  return 'document' as const
}

export function FileManagerDashboard() {
  const [files, setFiles] = useState<RecentStorageFile[]>(INITIAL_RECENT_FILES)
  const [query, setQuery] = useState('')
  const [transferPeriod, setTransferPeriod] = useState<'12m' | '30d' | '7d'>(
    '12m'
  )
  const [previewFile, setPreviewFile] = useState<RecentStorageFile | null>(null)
  const [renameTarget, setRenameTarget] = useState<RecentStorageFile | null>(
    null
  )
  const [renameValue, setRenameValue] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const uploadSeqRef = useRef(INITIAL_RECENT_FILES.length + 1)

  const usedGb = STORAGE_QUOTA.reduce((acc, s) => acc + s.gb, 0)
  const capGb = 1024

  const filtered = files.filter((f) =>
    f.name.toLowerCase().includes(query.toLowerCase())
  )

  const handleFilePicked = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const nextId = `file-${uploadSeqRef.current}`
    uploadSeqRef.current += 1
    setFiles((prev) => [
      {
        id: nextId,
        name: file.name,
        type: 'Upload',
        size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        modified: '2026-12-15',
      },
      ...prev,
    ])
    toast.success(`Uploaded "${file.name}" (demo).`)
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='File Storage Overview'
          description='Bucket capacity, category distribution, transfer bandwidth, and user upload telemetry.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <Button
                type='button'
                className='h-9 gap-1.5'
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className='size-4' aria-hidden='true' />
                Upload
              </Button>
              <Button asChild variant='outline' className='h-9'>
                <Link to='/apps/file-manager'>Open Explorer</Link>
              </Button>
            </div>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          {STORAGE_QUOTA.map((bucket, idx) => {
            const Icon =
              STORAGE_CATEGORY_ICONS[idx % STORAGE_CATEGORY_ICONS.length]
            return (
              <KpiCard
                key={bucket.name}
                title={bucket.name}
                value={`${bucket.gb} GB`}
                delta={`${Math.round((bucket.gb / capGb) * 100)}% of 1 TB bucket`}
                deltaTone='neutral'
                icon={<Icon className='size-4' />}
              />
            )
          })}
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-5'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Workspace Quota & Storage Usage
              </CardTitle>
              <HardDrive
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-1.5'>
                <div className='flex justify-between text-sm'>
                  <span className='font-semibold tabular-nums'>
                    {usedGb} GB used
                  </span>
                  <span className='text-muted-foreground tabular-nums'>
                    {capGb} GB total ({capGb - usedGb} GB free)
                  </span>
                </div>
                <Progress value={(usedGb / capGb) * 100} className='h-2' />
              </div>
              <BarList
                items={STORAGE_QUOTA.map((item) => ({
                  label: item.name,
                  valueLabel: `${item.gb} GB`,
                  percent: Math.round((item.gb / usedGb) * 100),
                }))}
              />
            </CardContent>
          </Card>

          <div className='min-w-0 lg:col-span-7'>
            <ChartCard
              title='Monthly Transfer Volume'
              description='Ingress uploads vs CDN/bucket egress (GB)'
              caption='Grouped bar chart of monthly file uploads and downloads in gigabytes'
              action={
                <Tabs
                  value={transferPeriod}
                  onValueChange={(v) =>
                    setTransferPeriod(v as '12m' | '30d' | '7d')
                  }
                >
                  <TabsList className='h-7'>
                    <TabsTrigger value='12m' className='px-2 text-xs'>
                      12 Months
                    </TabsTrigger>
                    <TabsTrigger value='30d' className='px-2 text-xs'>
                      30 Days
                    </TabsTrigger>
                    <TabsTrigger value='7d' className='px-2 text-xs'>
                      7 Days
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              }
            >
              <ResponsiveContainer width='100%' height={250}>
                <BarChart data={STORAGE_TRANSFERS_BY_PERIOD[transferPeriod]}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='label'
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
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--popover-foreground)',
                    }}
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey='uploadGb'
                    name='Uploads (GB)'
                    fill='var(--chart-2)'
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey='downloadGb'
                    name='Downloads (GB)'
                    fill='var(--chart-1)'
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-8'>
            <ChartCard
              title='User Upload Activity'
              description='Daily asset uploads and external link shares across workspaces'
              caption='Area chart of daily team uploads and shared assets'
            >
              <ResponsiveContainer width='100%' height={200}>
                <AreaChart data={USER_UPLOAD_ACTIVITY}>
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
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--popover-foreground)',
                    }}
                  />
                  <Area
                    isAnimationActive={false}
                    type='monotone'
                    dataKey='uploads'
                    name='Uploads'
                    stroke='var(--primary)'
                    fill='var(--primary)'
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                  <Area
                    isAnimationActive={false}
                    type='monotone'
                    dataKey='shares'
                    name='External shares'
                    stroke='var(--chart-3)'
                    fill='var(--chart-3)'
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Bucket Health & Retention
              </CardTitle>
              <CardDescription className='text-xs'>
                Automated snapshots & cold tier archiving
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-3 text-xs'>
              <div className='flex items-center justify-between rounded-md border p-3'>
                <span className='text-muted-foreground'>Tracked Objects</span>
                <span className='font-semibold tabular-nums'>
                  {files.length} recent · 1,428 total
                </span>
              </div>
              <div className='flex items-center justify-between rounded-md border p-3'>
                <span className='text-muted-foreground'>Deduplication</span>
                <Badge variant='secondary'>18.4% saved</Badge>
              </div>
              <div className='flex items-center justify-between rounded-md border p-3'>
                <span className='text-muted-foreground'>Retention Policy</span>
                <span className='font-medium'>90-day immutable</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className='shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
            <div>
              <CardTitle className='text-base font-semibold'>
                Recent Files
              </CardTitle>
              <CardDescription className='text-xs'>
                Preview, download, rename, or remove bucket uploads
              </CardDescription>
            </div>
            <Button asChild variant='outline' size='sm'>
              <Link to='/apps/file-manager'>View all</Link>
            </Button>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <Label
                htmlFor='demo-file-drop'
                className='flex cursor-pointer items-center gap-2 rounded-md border border-dashed px-4 py-2.5 text-sm hover:bg-muted/40'
              >
                <Upload className='size-4' aria-hidden='true' />
                <span>Upload demo file to bucket</span>
                <Input
                  ref={fileInputRef}
                  id='demo-file-drop'
                  type='file'
                  className='hidden'
                  onChange={handleFilePicked}
                />
              </Label>
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search recent files...'
                aria-label='Filter recent files'
                className='h-9 w-full sm:w-64'
              />
            </div>

            {filtered.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No matching storage files'
                description='Adjust your filename query or upload a demo file.'
                actionLabel='Clear search'
                onAction={() => setQuery('')}
              />
            ) : (
              <div className='overflow-x-auto rounded-md border'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-4'>File name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Modified</TableHead>
                      <TableHead className='text-end'>Size</TableHead>
                      <TableHead className='w-20 pe-4 text-end'>
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((f) => (
                      <TableRow key={f.id}>
                        <TableCell className='ps-4 font-medium'>
                          <button
                            type='button'
                            className='hover:text-primary hover:underline'
                            onClick={() => setPreviewFile(f)}
                          >
                            {f.name}
                          </button>
                        </TableCell>
                        <TableCell>
                          <Badge variant='secondary'>{f.type}</Badge>
                        </TableCell>
                        <TableCell className='tabular-nums'>
                          {f.modified}
                        </TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {f.size}
                        </TableCell>
                        <TableCell className='pe-4 text-end'>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                type='button'
                                size='icon'
                                variant='ghost'
                                className='size-7'
                                aria-label={`Open menu for ${f.name}`}
                              >
                                <MoreHorizontal
                                  className='size-4'
                                  aria-hidden='true'
                                />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align='end'>
                              <DropdownMenuItem
                                onClick={() => setPreviewFile(f)}
                              >
                                <Eye className='size-3.5' />
                                Preview
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  downloadRawCsv(
                                    `${f.name}.meta.txt`,
                                    `File: ${f.name}\nType: ${f.type}\nSize: ${f.size}\nModified: ${f.modified}\n`
                                  )
                                  toast.success(
                                    `Downloaded "${f.name}" metadata.`
                                  )
                                }}
                              >
                                <Download className='size-3.5' />
                                Download
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setRenameTarget(f)
                                  setRenameValue(f.name)
                                }}
                              >
                                <Pencil className='size-3.5' />
                                Rename
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className='text-destructive'
                                onClick={() => {
                                  setFiles((prev) =>
                                    prev.filter((row) => row.id !== f.id)
                                  )
                                  toast.info(`Removed "${f.name}" from bucket.`)
                                }}
                              >
                                <Trash2 className='size-3.5' />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </Main>

      <Dialog
        open={Boolean(previewFile)}
        onOpenChange={(open) => {
          if (!open) setPreviewFile(null)
        }}
      >
        <DialogContent className='sm:max-w-md'>
          {previewFile && (
            <>
              <DialogHeader>
                <DialogTitle>{previewFile.name}</DialogTitle>
                <DialogDescription>
                  {previewFile.type} · {previewFile.size} · Modified{' '}
                  {previewFile.modified}
                </DialogDescription>
              </DialogHeader>
              <img
                src={createDummyImage({
                  title: previewFile.name,
                  subtitle: `${previewFile.type} · ${previewFile.size}`,
                  variant: getPreviewVariant(previewFile.type),
                  width: 560,
                  height: 300,
                })}
                alt={previewFile.name}
                className='h-48 w-full rounded-lg border object-cover'
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(renameTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRenameTarget(null)
            setRenameValue('')
          }
        }}
      >
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Rename file</DialogTitle>
            <DialogDescription>
              Update the bucket object filename for this demo entry.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-1.5'>
            <Label htmlFor='rename-file-input'>File name</Label>
            <Input
              id='rename-file-input'
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setRenameTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type='button'
              onClick={() => {
                if (!renameTarget || !renameValue.trim()) return
                setFiles((prev) =>
                  prev.map((row) =>
                    row.id === renameTarget.id
                      ? { ...row, name: renameValue.trim() }
                      : row
                  )
                )
                toast.success(`Renamed file to "${renameValue.trim()}".`)
                setRenameTarget(null)
              }}
            >
              Save name
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function CryptoDashboard() {
  const [range, setRange] = useState<'24H' | '7D' | '1M' | '1Y'>('7D')
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [coin, setCoin] = useState('BTC')
  const [usdAmount, setUsdAmount] = useState('1500')
  const [unitAmount, setUnitAmount] = useState(() =>
    (1500 / CRYPTO_COINS[0].price).toFixed(6)
  )
  const [fundingWallet, setFundingWallet] = useState(CRYPTO_FUNDING_ACCOUNTS[0])
  const [orderMemo, setOrderMemo] = useState('Treasury DCA tranche')
  const [calcError, setCalcError] = useState('')
  const activitySeqRef = useRef(3)
  const [activities, setActivities] = useState([
    {
      id: 'act-1',
      text: 'Rebalanced 0.25 BTC to Cold Custody',
      time: '2h ago',
    },
    { id: 'act-2', text: 'Collected 1.8 ETH staking yield', time: 'Yesterday' },
  ])

  const activeCoin =
    CRYPTO_COINS.find((c) => c.symbol === coin) ?? CRYPTO_COINS[0]
  const portfolioInfo = CRYPTO_PORTFOLIO_DELTAS[range]
  const allocationSlices = useMemo(
    () =>
      CRYPTO_COINS.map((c) => ({
        name: `${c.name} (${c.symbol})`,
        symbol: c.symbol,
        value: Math.round(c.price * c.holding),
        fill: c.fill,
      })),
    []
  )
  const totalHoldingsUsd = useMemo(
    () => allocationSlices.reduce((acc, s) => acc + s.value, 0),
    [allocationSlices]
  )

  const handleUsdChange = (nextUsd: string) => {
    setUsdAmount(nextUsd)
    setCalcError('')
    const numeric = Number(nextUsd)
    if (Number.isFinite(numeric) && numeric >= 0) {
      setUnitAmount((numeric / activeCoin.price).toFixed(6))
    }
  }

  const handleUnitChange = (nextUnits: string) => {
    setUnitAmount(nextUnits)
    setCalcError('')
    const numeric = Number(nextUnits)
    if (Number.isFinite(numeric) && numeric >= 0) {
      setUsdAmount(String(Math.round(numeric * activeCoin.price * 100) / 100))
    }
  }

  const handleSelectCoin = (symbol: string) => {
    setCoin(symbol)
    setCalcError('')
    const targetCoin = CRYPTO_COINS.find((c) => c.symbol === symbol)
    if (targetCoin) {
      const numericUsd = Number(usdAmount)
      if (Number.isFinite(numericUsd) && numericUsd >= 0) {
        setUnitAmount((numericUsd / targetCoin.price).toFixed(6))
      }
    }
  }

  const submitOrder = () => {
    const numericUsd = Number(usdAmount)
    if (!Number.isFinite(numericUsd) || numericUsd <= 0) {
      setCalcError('Enter an order amount greater than $0.')
      return
    }
    const nextId = `act-${activitySeqRef.current}`
    activitySeqRef.current += 1
    const summary = `Simulated ${side} ${unitAmount} ${coin} ($${numericUsd.toLocaleString('en-US')}) via ${fundingWallet}`
    setActivities((prev) => [
      {
        id: nextId,
        text: orderMemo.trim() ? `${summary} · ${orderMemo.trim()}` : summary,
        time: 'Just now',
      },
      ...prev,
    ])
    toast.success(`${summary} (demo).`)
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Crypto Treasury Portfolio'
          description='Spot valuations, allocation breakdown, wallet selection, and bidirectional order calculator.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <Tabs
                value={range}
                onValueChange={(v) => setRange(v as '24H' | '7D' | '1M' | '1Y')}
              >
                <TabsList>
                  <TabsTrigger value='24H'>24H</TabsTrigger>
                  <TabsTrigger value='7D'>7D</TabsTrigger>
                  <TabsTrigger value='1M'>1M</TabsTrigger>
                  <TabsTrigger value='1Y'>1Y</TabsTrigger>
                </TabsList>
              </Tabs>
              <Button
                type='button'
                variant='outline'
                className='h-9 gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-crypto-holdings.csv',
                    ['symbol', 'name', 'price_usd', 'holding', 'change'],
                    CRYPTO_COINS.map((c) => [
                      c.symbol,
                      c.name,
                      c.price,
                      c.holding,
                      c.change,
                    ])
                  )
                  toast.success('Exported crypto holdings (CSV).')
                }}
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
            </div>
          }
        />

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-5'>
            <ChartCard
              title={`Portfolio Value ($${portfolioInfo.value.toLocaleString('en-US')})`}
              description={portfolioInfo.deltaLabel}
              caption='Area chart tracking crypto portfolio value across selectable timeframes'
            >
              <ResponsiveContainer width='100%' height={270}>
                <AreaChart data={CRYPTO_SERIES[range]}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='label'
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
                    tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--popover-foreground)',
                    }}
                  />
                  <Area
                    isAnimationActive={false}
                    type='monotone'
                    dataKey='value'
                    stroke='var(--primary)'
                    fill='var(--primary)'
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-3'>
            <ChartCard
              title='Overview'
              description='Holdings allocation across cold wallets'
              caption='Donut chart showing USD allocation across BTC, ETH, SOL, and USDC wallets'
            >
              <div className='space-y-4'>
                <div className='mx-auto h-[175px] w-full max-w-[180px]'>
                  <ResponsiveContainer width='100%' height={175}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={allocationSlices}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={45}
                        outerRadius={72}
                        paddingAngle={3}
                      >
                        {allocationSlices.map((slice) => (
                          <Cell key={slice.symbol} fill={slice.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--popover)',
                          borderColor: 'var(--border)',
                          borderRadius: 'var(--radius)',
                          color: 'var(--popover-foreground)',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className='space-y-1.5 text-xs'>
                  {allocationSlices.map((slice) => (
                    <li
                      key={slice.symbol}
                      className='flex items-center justify-between'
                    >
                      <span className='flex items-center gap-2 text-muted-foreground'>
                        <span
                          className='size-2.5 rounded-full'
                          style={{ backgroundColor: slice.fill }}
                          aria-hidden='true'
                        />
                        {slice.symbol}
                      </span>
                      <span className='font-medium tabular-nums'>
                        {Math.round((slice.value / totalHoldingsUsd) * 100)}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>
          </div>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Quick Order Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <Tabs
                value={side}
                onValueChange={(v) => setSide(v as 'buy' | 'sell')}
              >
                <TabsList className='grid w-full grid-cols-2'>
                  <TabsTrigger value='buy'>Buy</TabsTrigger>
                  <TabsTrigger value='sell'>Sell</TabsTrigger>
                </TabsList>
              </Tabs>
              <div className='grid grid-cols-2 gap-2.5'>
                <div className='space-y-1.5'>
                  <Label>Asset</Label>
                  <Select value={coin} onValueChange={handleSelectCoin}>
                    <SelectTrigger aria-label='Select crypto asset'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CRYPTO_COINS.map((c) => (
                        <SelectItem key={c.symbol} value={c.symbol}>
                          {c.symbol} · ${c.price.toLocaleString('en-US')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-1.5'>
                  <Label>Funding wallet</Label>
                  <Select
                    value={fundingWallet}
                    onValueChange={setFundingWallet}
                  >
                    <SelectTrigger aria-label='Funding wallet'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CRYPTO_FUNDING_ACCOUNTS.map((acc) => (
                        <SelectItem key={acc} value={acc}>
                          {acc}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className='grid grid-cols-2 gap-2.5'>
                <div className='space-y-1.5'>
                  <Label htmlFor='crypto-usd-input'>Amount (USD)</Label>
                  <Input
                    id='crypto-usd-input'
                    type='number'
                    min={1}
                    value={usdAmount}
                    onChange={(e) => handleUsdChange(e.target.value)}
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='crypto-units-input'>Quantity ({coin})</Label>
                  <Input
                    id='crypto-units-input'
                    type='number'
                    min={0}
                    step='0.0001'
                    value={unitAmount}
                    onChange={(e) => handleUnitChange(e.target.value)}
                  />
                </div>
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='crypto-memo-input'>Order memo</Label>
                <Input
                  id='crypto-memo-input'
                  value={orderMemo}
                  onChange={(e) => setOrderMemo(e.target.value)}
                  placeholder='Optional treasury memo'
                />
              </div>
              {calcError && (
                <p className='text-xs font-medium text-destructive'>
                  {calcError}
                </p>
              )}
              <Button
                type='button'
                className='w-full capitalize'
                onClick={submitOrder}
              >
                Make Payment · {side} {coin}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          {CRYPTO_COINS.map((c) => {
            const isActive = coin === c.symbol
            return (
              <button
                key={c.symbol}
                type='button'
                aria-pressed={isActive}
                onClick={() => handleSelectCoin(c.symbol)}
                className={cn(
                  'rounded-xl border bg-card text-start transition-colors hover:border-primary/60',
                  isActive && 'border-primary ring-2 ring-primary/20'
                )}
              >
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-1'>
                  <CardTitle className='text-sm font-semibold'>
                    {c.name} ({c.symbol})
                  </CardTitle>
                  <Badge variant={isActive ? 'default' : 'secondary'}>
                    {c.change}
                  </Badge>
                </CardHeader>
                <CardContent className='space-y-1'>
                  <div className='text-xl font-bold tabular-nums'>
                    ${(c.price * c.holding).toLocaleString('en-US')}
                  </div>
                  <p className='text-xs text-muted-foreground tabular-nums'>
                    {c.holding} {c.symbol} @ ${c.price.toLocaleString('en-US')}
                  </p>
                </CardContent>
              </button>
            )
          })}
        </div>

        <Card className='shadow-none'>
          <CardHeader>
            <CardTitle className='text-base font-semibold'>
              Recent Treasury Activities
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-2'>
            {activities.map((a) => (
              <div
                key={a.id}
                className='flex items-center justify-between rounded-md border px-3 py-2 text-xs'
              >
                <span className='font-medium'>{a.text}</span>
                <span className='text-muted-foreground'>{a.time}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </Main>
    </>
  )
}
