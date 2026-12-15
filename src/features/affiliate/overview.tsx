import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  Award,
  DollarSign,
  Link2,
  MousePointerClick,
  Percent,
  Target,
  Wallet,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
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
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  AFFILIATE_ACTIVITY,
  AFFILIATE_CHANNELS,
  AFFILIATE_CONVERSIONS,
  AFFILIATE_TIMEFRAME_DATA,
  INITIAL_CAMPAIGNS,
  INITIAL_TRACKING_LINKS,
} from './affiliate-data'

type OverviewTimeframe = 'today' | '7d' | 'month'

export function AffiliateOverview() {
  const [timeframe, setTimeframe] = useState<OverviewTimeframe>('month')
  const snapshot = AFFILIATE_TIMEFRAME_DATA[timeframe]
  const joinedCount = INITIAL_CAMPAIGNS.filter(
    (c) => c.stage === 'joined'
  ).length
  const activeLinksCount = INITIAL_TRACKING_LINKS.filter((l) => l.active).length
  const monthlyGoalTarget = 12000
  const monthlyEarned = 10150
  const goalPercent = Math.round((monthlyEarned / monthlyGoalTarget) * 100)

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <PageHeader
          title='Welcome back, Toby'
          description='Referral traffic velocity, partner earnings, top campaigns, and recent conversions.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <Tabs
                value={timeframe}
                onValueChange={(v) => setTimeframe(v as OverviewTimeframe)}
              >
                <TabsList>
                  <TabsTrigger value='today'>Today</TabsTrigger>
                  <TabsTrigger value='7d'>7 days</TabsTrigger>
                  <TabsTrigger value='month'>This month</TabsTrigger>
                </TabsList>
              </Tabs>
              <Button asChild size='sm' variant='outline'>
                <Link to='/dashboards/affiliate/campaigns'>Campaigns</Link>
              </Button>
              <Button asChild size='sm' variant='outline'>
                <Link to='/dashboards/affiliate/links'>Tracking links</Link>
              </Button>
              <Button asChild size='sm'>
                <Link to='/dashboards/affiliate/payouts'>
                  Payouts
                  <ArrowRight className='ms-1.5 size-3.5' aria-hidden='true' />
                </Link>
              </Button>
            </div>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Partner Commissions'
            value={snapshot.commissions}
            delta={snapshot.commDelta}
            deltaTone='positive'
            icon={<DollarSign className='size-4' />}
          />
          <KpiCard
            title='Qualified Clicks'
            value={snapshot.clicks}
            delta={snapshot.clicksDelta}
            deltaTone='positive'
            icon={<MousePointerClick className='size-4' />}
          />
          <KpiCard
            title='Conversion Rate'
            value={snapshot.convRate}
            delta={snapshot.convDelta}
            deltaTone='positive'
            icon={<Percent className='size-4' />}
          />
          <KpiCard
            title='Active Links'
            value={String(activeLinksCount)}
            delta={`${joinedCount} joined · ${INITIAL_CAMPAIGNS.length} total brands`}
            deltaTone='neutral'
            icon={<Link2 className='size-4' />}
          />
        </div>

        <div className='grid gap-4 md:grid-cols-3'>
          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <div>
                <CardTitle className='text-sm font-medium'>
                  Partner level
                </CardTitle>
                <CardDescription className='text-xs'>
                  Tier unlocked via Q4 volume
                </CardDescription>
              </div>
              <Award className='size-4 text-amber-500' aria-hidden='true' />
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='flex items-center justify-between'>
                <span className='text-lg font-bold'>Gold Tier</span>
                <Badge variant='secondary'>+15% RevShare Boost</Badge>
              </div>
              <Progress value={84} className='h-2' />
              <p className='text-xs text-muted-foreground'>
                $1,850 away from Platinum Tier (instant daily settlement)
              </p>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <div>
                <CardTitle className='text-sm font-medium'>
                  Available balance
                </CardTitle>
                <CardDescription className='text-xs'>
                  Ready for immediate withdrawal
                </CardDescription>
              </div>
              <Wallet
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='flex items-end justify-between gap-2'>
              <div>
                <p className='text-2xl font-bold tabular-nums'>$4,820.40</p>
                <p className='text-xs text-muted-foreground'>
                  +$1,240.00 pending clearing
                </p>
              </div>
              <Button asChild size='sm' variant='outline'>
                <Link to='/dashboards/affiliate/payouts'>Withdraw</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <div>
                <CardTitle className='text-sm font-medium'>
                  Monthly goal
                </CardTitle>
                <CardDescription className='text-xs'>
                  December payout target progress
                </CardDescription>
              </div>
              <Target
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='flex items-center justify-between text-xs'>
                <span className='font-semibold tabular-nums'>
                  ${monthlyEarned.toLocaleString('en-US')} / $
                  {monthlyGoalTarget.toLocaleString('en-US')}
                </span>
                <span className='font-medium text-emerald-600 tabular-nums'>
                  {goalPercent}%
                </span>
              </div>
              <Progress value={goalPercent} className='h-2' />
              <p className='text-xs text-muted-foreground'>
                On pace to exceed target by Dec 27
              </p>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-7'>
            <ChartCard
              title='Clicks & Commission Trend'
              description='Referred traffic vs accrued affiliate payout'
              caption='Dual area chart showing daily affiliate clicks alongside earned commissions'
            >
              <ResponsiveContainer width='100%' height={255}>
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
                    dataKey='clicks'
                    name='Clicks'
                    stroke='var(--chart-2)'
                    fill='var(--chart-2)'
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                  <Area
                    isAnimationActive={false}
                    type='monotone'
                    dataKey='commission'
                    name='Commission ($)'
                    stroke='var(--chart-1)'
                    fill='var(--chart-1)'
                    fillOpacity={0.25}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <Card className='min-w-0 shadow-none lg:col-span-5'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Top Attribution Channels
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BarList items={AFFILIATE_CHANNELS} />
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-7'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Top links
              </CardTitle>
              <Button asChild size='sm' variant='outline'>
                <Link to='/dashboards/affiliate/links'>Manage links</Link>
              </Button>
            </CardHeader>
            <CardContent className='px-0'>
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Label</TableHead>
                      <TableHead>Channel</TableHead>
                      <TableHead className='text-end'>Clicks</TableHead>
                      <TableHead className='pe-6 text-end'>
                        Commission
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {INITIAL_TRACKING_LINKS.slice(0, 4).map((lnk) => (
                      <TableRow key={lnk.id}>
                        <TableCell className='ps-6 font-medium'>
                          {lnk.label}
                        </TableCell>
                        <TableCell className='text-muted-foreground'>
                          {lnk.channel}
                        </TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {lnk.clicks.toLocaleString('en-US')}
                        </TableCell>
                        <TableCell className='pe-6 text-end font-semibold tabular-nums'>
                          ${lnk.commission.toLocaleString('en-US')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-5'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Recent activity
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-2.5'>
              {AFFILIATE_ACTIVITY.map((item) => (
                <div
                  key={item.id}
                  className='rounded-md border bg-muted/20 p-3 text-xs'
                >
                  <p className='font-medium'>{item.title}</p>
                  <p className='mt-0.5 text-muted-foreground'>{item.time}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='flex flex-row items-center justify-between space-y-0'>
            <CardTitle className='text-base font-semibold'>
              Recent Conversions
            </CardTitle>
            <Button asChild size='sm' variant='outline'>
              <Link to='/dashboards/affiliate/conversions'>
                All conversions
              </Link>
            </Button>
          </CardHeader>
          <CardContent className='px-0'>
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='ps-6'>ID</TableHead>
                    <TableHead>Campaign</TableHead>
                    <TableHead>Link</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className='pe-6 text-end'>Commission</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {AFFILIATE_CONVERSIONS.slice(0, 4).map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className='ps-6 font-medium'>
                        {row.id}
                      </TableCell>
                      <TableCell>{row.campaign}</TableCell>
                      <TableCell className='text-muted-foreground'>
                        {row.link}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={row.status}
                          tone={
                            row.status === 'approved'
                              ? 'success'
                              : row.status === 'pending'
                                ? 'warning'
                                : 'failed'
                          }
                        />
                      </TableCell>
                      <TableCell className='pe-6 text-end font-semibold tabular-nums'>
                        ${row.commission.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </Main>
    </>
  )
}
