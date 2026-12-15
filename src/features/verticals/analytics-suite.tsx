import { useMemo, useState } from 'react'
import { differenceInCalendarDays } from 'date-fns'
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
  MousePointerClick,
  Search,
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
import { downloadCsv } from '@/lib/csv'
import { createDummyImage } from '@/lib/dummy-image'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  AI_MEMBER_USAGE,
  AI_MODELS,
  AI_USAGE_SERIES,
  CRYPTO_COINS,
  CRYPTO_SERIES,
  INITIAL_RECENT_FILES,
  STORAGE_QUOTA,
  STORAGE_TRANSFERS,
  WEB_ACQUISITION,
  WEB_COUNTRIES,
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

  const totalSessions = useMemo(
    () => scaledSeries.reduce((acc, item) => acc + item.sessions, 0),
    [scaledSeries]
  )
  const totalConversions = useMemo(
    () => scaledSeries.reduce((acc, item) => acc + item.conversions, 0),
    [scaledSeries]
  )

  const filteredPages = useMemo(() => {
    const q = pageQuery.trim().toLowerCase()
    if (!q) return WEB_TOP_PAGES
    return WEB_TOP_PAGES.filter((p) => p.path.toLowerCase().includes(q))
  }, [pageQuery])

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Website Analytics'
          description='Sessions, conversion velocity, landing path performance, and campaign attribution.'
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
            value='34.8%'
            delta='-2.6 pts improvement'
            deltaTone='positive'
            icon={<Activity className='size-4' />}
          />
          <KpiCard
            title='Avg. Duration'
            value='4m 12s'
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
                        data={WEB_ACQUISITION}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={50}
                        outerRadius={76}
                        paddingAngle={3}
                      >
                        {WEB_ACQUISITION.map((c) => (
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
                  {WEB_ACQUISITION.map((item) => (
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
              <BarList items={WEB_COUNTRIES} />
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
    </>
  )
}

export function AiAnalyticsDashboard() {
  const [period, setPeriod] = useState<'7D' | '30D' | '90D'>('7D')
  const [metric, setMetric] = useState<'tokensM' | 'cost'>('tokensM')
  const [query, setQuery] = useState('')

  const periodScale = period === '7D' ? 1 : period === '30D' ? 4 : 12
  const scaledUsage = useMemo(
    () =>
      AI_USAGE_SERIES.map((d) => ({
        day: d.day,
        tokensM: Number((d.tokensM * periodScale).toFixed(1)),
        cost: Math.round(d.cost * periodScale),
      })),
    [periodScale]
  )

  const filteredMembers = AI_MEMBER_USAGE.filter(
    (m) =>
      m.member.toLowerCase().includes(query.toLowerCase()) ||
      m.team.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='AI Telemetry & Cost'
          description='Token throughput, model spend attribution, and per-member prompt consumption.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <Tabs
                value={period}
                onValueChange={(v) => setPeriod(v as '7D' | '30D' | '90D')}
              >
                <TabsList>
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
                    ['member', 'team', 'tokens', 'cost', 'calls'],
                    filteredMembers.map((m) => [
                      m.member,
                      m.team,
                      m.tokens,
                      m.cost,
                      m.calls,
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

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title={`Total Tokens (${period})`}
            value={`${(114.1 * periodScale).toFixed(1)}M`}
            delta='+18.2% inference volume'
            deltaTone='positive'
            icon={<Cpu className='size-4' />}
          />
          <KpiCard
            title='Estimated Spend'
            value={`$${(1366 * periodScale).toLocaleString('en-US')}.00`}
            delta='$1.19 blended / 100k tokens'
            deltaTone='neutral'
            icon={<Coins className='size-4' />}
          />
          <KpiCard
            title='Median Latency'
            value='640 ms'
            delta='-95 ms vs prior sprint'
            deltaTone='positive'
            icon={<Clock className='size-4' />}
          />
          <KpiCard
            title='Cache Hit Ratio'
            value='41.6%'
            delta='Saves ~$540 weekly'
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
              <ResponsiveContainer width='100%' height={250}>
                <AreaChart data={scaledUsage}>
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
                        data={AI_MODELS}
                        dataKey='share'
                        nameKey='name'
                        innerRadius={50}
                        outerRadius={76}
                        paddingAngle={3}
                      >
                        {AI_MODELS.map((m) => (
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
                  {AI_MODELS.map((m) => (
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
                        {m.share}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>
          </div>
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
            <CardTitle className='text-base font-semibold'>
              Member Token Attribution
            </CardTitle>
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Filter team or member...'
              aria-label='Filter AI member usage'
              className='h-8 w-52'
            />
          </CardHeader>
          <CardContent className='px-0'>
            {filteredMembers.length === 0 ? (
              <div className='px-6 pb-4'>
                <DataState
                  variant='filtered-empty'
                  title='No matching AI team members'
                  description='Clear the member query to see usage attribution.'
                  actionLabel='Reset search'
                  onAction={() => setQuery('')}
                />
              </div>
            ) : (
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Member</TableHead>
                      <TableHead>Team</TableHead>
                      <TableHead className='text-end'>API Calls</TableHead>
                      <TableHead className='text-end'>Tokens</TableHead>
                      <TableHead className='pe-6 text-end'>Cost</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMembers.map((m) => (
                      <TableRow key={m.member}>
                        <TableCell className='ps-6 font-medium'>
                          {m.member}
                        </TableCell>
                        <TableCell>{m.team}</TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {m.calls.toLocaleString('en-US')}
                        </TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {m.tokens}
                        </TableCell>
                        <TableCell className='pe-6 text-end font-semibold tabular-nums'>
                          {m.cost}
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
    </>
  )
}

const STORAGE_CATEGORY_ICONS = [Film, ImageIcon, FileArchive, FileText]

export function FileManagerDashboard() {
  const [files, setFiles] = useState(INITIAL_RECENT_FILES)
  const [query, setQuery] = useState('')
  const [previewFile, setPreviewFile] = useState<
    (typeof INITIAL_RECENT_FILES)[number] | null
  >(null)
  const usedGb = STORAGE_QUOTA.reduce((acc, s) => acc + s.gb, 0)
  const capGb = 1024

  const filtered = files.filter((f) =>
    f.name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='File Storage Overview'
          description='Bucket capacity, category distribution, transfer bandwidth, and recent archives.'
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
                Workspace Quota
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
                    {capGb} GB total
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
            >
              <ResponsiveContainer width='100%' height={250}>
                <BarChart data={STORAGE_TRANSFERS}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='month'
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

        <Card className='shadow-none'>
          <CardContent className='space-y-4 pt-6'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <Label
                htmlFor='demo-file-drop'
                className='flex cursor-pointer items-center gap-2 rounded-md border border-dashed px-4 py-2.5 text-sm hover:bg-muted/40'
              >
                <Upload className='size-4' aria-hidden='true' />
                <span>Upload demo file to bucket</span>
                <Input
                  id='demo-file-drop'
                  type='file'
                  className='hidden'
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setFiles((prev) => [
                      {
                        name: file.name,
                        type: 'Upload',
                        size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
                        modified: '2026-12-15',
                      },
                      ...prev,
                    ])
                    toast.success(`Uploaded "${file.name}" (demo).`)
                  }}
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
                      <TableRow key={f.name}>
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
                          <div className='flex justify-end gap-1'>
                            <Button
                              type='button'
                              size='icon'
                              variant='ghost'
                              className='size-7'
                              aria-label={`Preview ${f.name}`}
                              onClick={() => setPreviewFile(f)}
                            >
                              <Eye className='size-3.5' aria-hidden='true' />
                            </Button>
                            <Button
                              type='button'
                              size='icon'
                              variant='ghost'
                              className='size-7 text-destructive'
                              aria-label={`Delete ${f.name}`}
                              onClick={() => {
                                setFiles((prev) =>
                                  prev.filter((row) => row.name !== f.name)
                                )
                                toast.info(`Removed "${f.name}" from bucket.`)
                              }}
                            >
                              <Trash2 className='size-3.5' aria-hidden='true' />
                            </Button>
                          </div>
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
                  variant: 'product',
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
    </>
  )
}

export function CryptoDashboard() {
  const [range, setRange] = useState<'24H' | '7D' | '1M' | '1Y'>('7D')
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [coin, setCoin] = useState('BTC')
  const [usdAmount, setUsdAmount] = useState('1500')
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
  const estUnits = (
    Math.max(0, Number(usdAmount) || 0) / activeCoin.price
  ).toFixed(6)

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Crypto Treasury Portfolio'
          description='Spot valuations, cold wallet holdings, and order estimation calculator.'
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
          <div className='min-w-0 lg:col-span-8'>
            <ChartCard
              title='Portfolio Value ($189,240)'
              description='+8.4% net appreciation over trailing 30 days'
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

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Quick Order Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <Tabs
                value={side}
                onValueChange={(v) => setSide(v as 'buy' | 'sell')}
              >
                <TabsList className='grid w-full grid-cols-2'>
                  <TabsTrigger value='buy'>Buy</TabsTrigger>
                  <TabsTrigger value='sell'>Sell</TabsTrigger>
                </TabsList>
              </Tabs>
              <div className='space-y-1.5'>
                <Label>Asset</Label>
                <Select value={coin} onValueChange={setCoin}>
                  <SelectTrigger>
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
                <Label htmlFor='crypto-usd-input'>Amount (USD)</Label>
                <Input
                  id='crypto-usd-input'
                  type='number'
                  min={1}
                  value={usdAmount}
                  onChange={(e) => setUsdAmount(e.target.value)}
                />
              </div>
              <div className='rounded-md border bg-muted/20 p-3 text-xs'>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground'>
                    Estimated {coin}
                  </span>
                  <span className='font-semibold tabular-nums'>
                    {estUnits} {coin}
                  </span>
                </div>
              </div>
              <Button
                type='button'
                className='w-full capitalize'
                onClick={() => {
                  const summary = `Simulated ${side} ${estUnits} ${coin} ($${usdAmount})`
                  setActivities((prev) => [
                    {
                      id: `act-${Date.now()}`,
                      text: summary,
                      time: 'Just now',
                    },
                    ...prev,
                  ])
                  toast.success(`${summary} (demo).`)
                }}
              >
                Preview {side} {coin}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          {CRYPTO_COINS.map((c) => (
            <Card key={c.symbol} className='shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-1'>
                <CardTitle className='text-sm font-semibold'>
                  {c.name} ({c.symbol})
                </CardTitle>
                <Badge variant='secondary'>{c.change}</Badge>
              </CardHeader>
              <CardContent className='space-y-1'>
                <div className='text-xl font-bold tabular-nums'>
                  ${(c.price * c.holding).toLocaleString('en-US')}
                </div>
                <p className='text-xs text-muted-foreground tabular-nums'>
                  {c.holding} {c.symbol} @ ${c.price.toLocaleString('en-US')}
                </p>
              </CardContent>
            </Card>
          ))}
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
