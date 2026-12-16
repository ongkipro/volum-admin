import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  DollarSign,
  Info,
  MousePointerClick,
  Percent,
  Plus,
  ShoppingBag,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  AFFILIATE_ACTIVITY,
  AFFILIATE_CHANNELS,
  AFFILIATE_TIMEFRAME_DATA,
  INITIAL_TRACKING_LINKS,
} from './affiliate-data'

type OverviewTimeframe = 'today' | '7d' | 'month'

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
}

const SPARKS = [
  'M 2 22 L 10 19 L 18 20 L 26 14 L 34 16 L 42 10 L 50 11 L 58 4',
  'M 2 20 L 10 22 L 18 16 L 26 17 L 34 11 L 42 13 L 50 7 L 58 5',
  'M 2 21 L 10 18 L 18 19 L 26 15 L 34 13 L 42 14 L 50 9 L 58 6',
  'M 2 10 L 10 12 L 18 9 L 26 14 L 34 13 L 42 17 L 50 15 L 58 18',
  'M 2 16 L 10 14 L 18 18 L 26 12 L 34 14 L 42 9 L 50 11 L 58 7',
]

export function AffiliateOverview() {
  const [timeframe, setTimeframe] = useState<OverviewTimeframe>('month')
  const snapshot = AFFILIATE_TIMEFRAME_DATA[timeframe]

  const monthlyGoalTarget = 12000
  const monthlyEarned = 10150
  const goalPercent = Math.round((monthlyEarned / monthlyGoalTarget) * 100)
  const totalClicks = AFFILIATE_CHANNELS.reduce((acc, c) => acc + c.clicks, 0)

  const kpis = [
    {
      label: 'Earnings',
      value: snapshot.earnings,
      delta: snapshot.earningsDelta,
      negative: false,
      icon: DollarSign,
      spark: SPARKS[0],
    },
    {
      label: 'Clicks',
      value: snapshot.clicks,
      delta: snapshot.clicksDelta,
      negative: false,
      icon: MousePointerClick,
      spark: SPARKS[1],
    },
    {
      label: 'Conversions',
      value: snapshot.conversions,
      delta: snapshot.conversionsDelta,
      negative: false,
      icon: ShoppingBag,
      spark: SPARKS[2],
    },
    {
      label: 'Conversion rate',
      value: snapshot.convRate,
      delta: snapshot.convDelta,
      negative: Boolean(snapshot.convNegative),
      icon: Percent,
      spark: SPARKS[3],
    },
    {
      label: 'EPC',
      value: snapshot.epc,
      delta: snapshot.epcDelta,
      negative: false,
      icon: Target,
      spark: SPARKS[4],
    },
  ]

  const topLinks = INITIAL_TRACKING_LINKS.slice(0, 5)

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>
              Welcome back, Toby
            </h1>
            <p className='text-xs text-muted-foreground'>
              Here is how your partner links are performing across channels.
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <Tabs
              value={timeframe}
              onValueChange={(v) => setTimeframe(v as OverviewTimeframe)}
            >
              <TabsList className='h-9'>
                <TabsTrigger value='today' className='h-8 text-xs'>
                  Today
                </TabsTrigger>
                <TabsTrigger value='7d' className='h-8 text-xs'>
                  7 days
                </TabsTrigger>
                <TabsTrigger value='month' className='h-8 text-xs'>
                  This month
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button asChild size='sm' className='h-9 gap-1.5'>
              <Link to='/dashboards/affiliate/links'>
                <Plus className='size-4' aria-hidden='true' />
                New link
              </Link>
            </Button>
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-5'>
          {kpis.map((item) => {
            const Icon = item.icon
            return (
              <Card key={item.label} className='shadow-none'>
                <CardContent className='space-y-3 pt-4 pb-4'>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted-foreground'>
                      <span className='flex size-6 shrink-0 items-center justify-center rounded-md border bg-muted/40'>
                        <Icon className='size-3.5' aria-hidden='true' />
                      </span>
                      <span className='truncate'>{item.label}</span>
                    </span>
                    <span
                      className={cn(
                        'inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums',
                        item.negative
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      )}
                    >
                      {item.negative ? (
                        <TrendingDown className='size-3' aria-hidden='true' />
                      ) : (
                        <TrendingUp className='size-3' aria-hidden='true' />
                      )}
                      {item.delta}
                    </span>
                  </div>
                  <div className='flex items-end justify-between gap-2'>
                    <div className='min-w-0'>
                      <div className='text-2xl font-bold tracking-tight tabular-nums'>
                        {item.value}
                      </div>
                      <div className='truncate text-xs text-muted-foreground'>
                        vs same period
                      </div>
                    </div>
                    <svg
                      viewBox='0 0 60 26'
                      aria-hidden='true'
                      className='h-7 w-14 shrink-0'
                    >
                      <path
                        d={item.spark}
                        fill='none'
                        stroke='var(--foreground)'
                        strokeWidth='1.75'
                        strokeLinecap='round'
                        strokeLinejoin='round'
                      />
                    </svg>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-8'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-3'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Partner level
                </CardTitle>
                <CardDescription className='text-xs'>
                  Higher levels add a bonus on top of every commission
                </CardDescription>
              </div>
              <Button asChild size='sm' variant='outline' className='h-8 gap-1'>
                <Link to='/dashboards/affiliate/campaigns'>
                  Campaigns
                  <ArrowUpRight className='size-3.5' aria-hidden='true' />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-center'>
                <div className='flex items-center gap-3'>
                  <div className='flex size-10 items-center justify-center rounded-lg border bg-muted/40'>
                    <Award className='size-5' aria-hidden='true' />
                  </div>
                  <div>
                    <div className='text-xl font-bold'>Platinum</div>
                    <div className='text-xs text-muted-foreground'>
                      +3% commission bonus
                    </div>
                  </div>
                </div>
                <div className='space-y-1 sm:w-56 sm:text-end'>
                  <div className='flex items-center justify-between text-xs'>
                    <span className='text-muted-foreground'>
                      Lifetime earnings
                    </span>
                    <span className='font-semibold tabular-nums'>
                      $28,450 / $30,000
                    </span>
                  </div>
                  <div className='h-2 w-full overflow-hidden rounded-full bg-muted'>
                    <div
                      className='h-full rounded-full bg-foreground'
                      style={{ width: '94%' }}
                    />
                  </div>
                  <div className='flex items-center justify-between text-xs text-muted-foreground'>
                    <span>Platinum</span>
                    <span>$1,550 to Diamond</span>
                  </div>
                </div>
              </div>

              <div className='grid grid-cols-5 gap-1.5 pt-1 text-xs'>
                {['Starter', 'Silver', 'Gold', 'Platinum', 'Diamond'].map(
                  (tier, idx) => (
                    <div key={tier} className='space-y-1.5'>
                      <div
                        className={cn(
                          'h-1.5 rounded-full',
                          idx <= 3 ? 'bg-foreground' : 'bg-muted'
                        )}
                      />
                      <div
                        className={cn(
                          'truncate',
                          idx === 3
                            ? 'font-semibold text-foreground'
                            : 'text-muted-foreground'
                        )}
                      >
                        {tier}
                      </div>
                    </div>
                  )
                )}
              </div>

              <div className='flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2 text-xs text-muted-foreground'>
                <span className='inline-flex items-center gap-2'>
                  <Info className='size-3.5 shrink-0' aria-hidden='true' />
                  Levels count approved and paid commission. Reversed orders do
                  not count.
                </span>
                <Link
                  to='/dashboards/affiliate/conversions'
                  className='shrink-0 font-medium text-foreground hover:underline'
                >
                  Conversions
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Available balance
                </CardTitle>
                <CardDescription className='text-xs'>
                  Wise USD ••8812 · hello@volum.dev
                </CardDescription>
              </div>
              <Wallet
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <div className='text-3xl font-bold tracking-tight tabular-nums'>
                  $4,820.40
                </div>
                <p className='mt-1 text-xs text-muted-foreground'>
                  $1,240.00 pending in the 30-day attribution window
                </p>
              </div>
              <Button asChild className='h-9 w-full'>
                <Link to='/dashboards/affiliate/payouts'>Pay out</Link>
              </Button>
              <p className='text-center text-xs text-muted-foreground'>
                Next automatic payout on Jan 1, 2027
              </p>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 space-y-4 lg:col-span-8'>
            <Card className='shadow-none'>
              <CardHeader className='pb-2'>
                <CardTitle className='text-base font-semibold'>
                  Earnings this month
                </CardTitle>
                <CardDescription className='text-xs'>
                  {snapshot.earnings} settled by Dec 15 ·{' '}
                  <span className='font-medium text-emerald-600 dark:text-emerald-400'>
                    {snapshot.headlineDelta}
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='h-60 w-full'>
                  <ResponsiveContainer width='100%' height='100%'>
                    <AreaChart data={snapshot.series}>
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
                      <Area
                        type='monotone'
                        isAnimationActive={false}
                        dataKey='commission'
                        name='Commission ($)'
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
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
                <div>
                  <CardTitle className='text-base font-semibold'>
                    Top links
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    By commission, last 30 days
                  </CardDescription>
                </div>
                <Button
                  asChild
                  size='sm'
                  variant='outline'
                  className='h-8 gap-1'
                >
                  <Link to='/dashboards/affiliate/links'>
                    All links
                    <ArrowRight className='size-3.5' aria-hidden='true' />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className='px-0 pb-2'>
                <div className='overflow-x-auto'>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='ps-6'>Link</TableHead>
                        <TableHead className='text-end'>Clicks</TableHead>
                        <TableHead className='text-end'>Conv. rate</TableHead>
                        <TableHead className='pe-6 text-end'>
                          Commission
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {topLinks.map((lnk) => {
                        const rate = (
                          (lnk.conversions / lnk.clicks) *
                          100
                        ).toFixed(2)
                        return (
                          <TableRow key={lnk.id}>
                            <TableCell className='ps-6'>
                              <div className='font-medium'>{lnk.label}</div>
                              <div className='text-xs text-muted-foreground'>
                                {lnk.shortUrl.replace('https://', '')} ·{' '}
                                {lnk.campaign} · {lnk.channel}
                              </div>
                            </TableCell>
                            <TableCell className='text-end tabular-nums'>
                              {lnk.clicks.toLocaleString('en-US')}
                            </TableCell>
                            <TableCell className='text-end tabular-nums'>
                              {rate}%
                            </TableCell>
                            <TableCell className='pe-6 text-end font-semibold tabular-nums'>
                              ${lnk.commission.toLocaleString('en-US')}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-base font-semibold'>
                  Clicks by channel
                </CardTitle>
                <CardDescription className='text-xs'>
                  {totalClicks.toLocaleString('en-US')} clicks, last 30 days
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='flex h-2 w-full gap-1 overflow-hidden rounded-full'>
                  {AFFILIATE_CHANNELS.map((ch, idx) => (
                    <span
                      key={ch.label}
                      className={cn(
                        'rounded-full',
                        [
                          'bg-foreground',
                          'bg-foreground/70',
                          'bg-foreground/45',
                          'bg-foreground/20',
                        ][idx % 4]
                      )}
                      style={{ width: `${ch.percent}%` }}
                    />
                  ))}
                </div>
                <div className='space-y-2.5 text-xs'>
                  {AFFILIATE_CHANNELS.map((ch, idx) => (
                    <div
                      key={ch.label}
                      className='flex items-center justify-between gap-4'
                    >
                      <span className='inline-flex items-center gap-2 font-medium'>
                        <span
                          className={cn(
                            'size-2 rounded-full',
                            [
                              'bg-foreground',
                              'bg-foreground/70',
                              'bg-foreground/45',
                              'bg-foreground/20',
                            ][idx % 4]
                          )}
                          aria-hidden='true'
                        />
                        {ch.label}
                      </span>
                      <div className='flex items-center gap-6 tabular-nums'>
                        <span className='text-muted-foreground'>
                          {ch.sublabel}
                        </span>
                        <span className='w-12 text-end text-muted-foreground'>
                          {ch.clicks.toLocaleString('en-US')}
                        </span>
                        <span className='w-14 text-end font-semibold'>
                          {ch.valueLabel}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className='min-w-0 space-y-4 lg:col-span-4'>
            <Card className='shadow-none'>
              <CardHeader className='pb-2'>
                <CardTitle className='text-base font-semibold'>
                  Monthly goal
                </CardTitle>
                <CardDescription className='text-xs'>
                  ${monthlyGoalTarget.toLocaleString('en-US')} in December
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-3'>
                <div className='relative mx-auto h-40 w-full max-w-48'>
                  <ResponsiveContainer width='100%' height='100%'>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Earned', value: goalPercent },
                          {
                            name: 'Remaining',
                            value: Math.max(0, 100 - goalPercent),
                          },
                        ]}
                        dataKey='value'
                        startAngle={210}
                        endAngle={-30}
                        innerRadius={56}
                        outerRadius={70}
                        strokeWidth={0}
                        isAnimationActive={false}
                      >
                        <Cell fill='var(--foreground)' />
                        <Cell fill='var(--muted)' />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-2'>
                    <span className='text-2xl font-bold tabular-nums'>
                      {goalPercent}%
                    </span>
                    <span className='text-xs text-muted-foreground'>
                      of goal
                    </span>
                  </div>
                </div>
                <div className='flex items-center justify-between border-t pt-3 text-xs'>
                  <span className='text-muted-foreground'>
                    ${monthlyEarned.toLocaleString('en-US')} earned
                  </span>
                  <span className='font-semibold tabular-nums'>
                    $
                    {(monthlyGoalTarget - monthlyEarned).toLocaleString(
                      'en-US'
                    )}{' '}
                    to go
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
                <div>
                  <CardTitle className='text-base font-semibold'>
                    Recent activity
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Latest orders and payouts
                  </CardDescription>
                </div>
                <Button asChild size='icon' variant='ghost' className='size-8'>
                  <Link
                    to='/dashboards/affiliate/conversions'
                    aria-label='View all affiliate conversions'
                  >
                    <ArrowRight className='size-4' aria-hidden='true' />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className='divide-y'>
                {AFFILIATE_ACTIVITY.map((act) => (
                  <div
                    key={act.id}
                    className='flex items-start justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0'
                  >
                    <div className='flex min-w-0 items-start gap-2.5'>
                      <span className='mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border bg-muted/40'>
                        {act.isPayout ? (
                          <Wallet className='size-3.5' aria-hidden='true' />
                        ) : (
                          <ShoppingBag
                            className='size-3.5'
                            aria-hidden='true'
                          />
                        )}
                      </span>
                      <div className='min-w-0'>
                        <div className='truncate text-sm font-medium'>
                          {act.title}
                        </div>
                        <div className='truncate text-xs text-muted-foreground'>
                          {act.meta}
                        </div>
                      </div>
                    </div>
                    <div className='shrink-0 text-end'>
                      <div className='text-sm font-semibold tabular-nums'>
                        {act.amount}
                      </div>
                      <div className='text-xs text-muted-foreground'>
                        {act.time}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </Main>
    </>
  )
}
