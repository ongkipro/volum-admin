import { useRef, useState } from 'react'
import { Activity, Gauge, Plus, Users } from 'lucide-react'
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { BarList } from '@/components/dashboard/bar-list'
import { ChartCard } from '@/components/dashboard/chart-card'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { ANALYTICS_COHORTS, ANALYTICS_TRAFFIC_PIE } from './widgets-data'
import { WidgetsHeader } from './widgets-header'

const BOUNCE_SERIES = [
  { d: 'Mon', rate: 36.2 },
  { d: 'Tue', rate: 35.1 },
  { d: 'Wed', rate: 34.8 },
  { d: 'Thu', rate: 33.4 },
  { d: 'Fri', rate: 32.9 },
]

const PULSE_DELTAS = [7, 11, 5, -4, 9]

export function AnalyticsWidgetsGallery() {
  const [liveCount, setLiveCount] = useState(418)
  const [goalPct, setGoalPct] = useState(74)
  const pulseStepRef = useRef(0)

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <WidgetsHeader active='analytics' />

        <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Live Visitors Right Now
              </CardTitle>
              <Users className='size-4 text-primary' aria-hidden='true' />
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='flex items-center justify-between'>
                <span className='text-2xl font-bold tabular-nums'>
                  {liveCount}
                </span>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-8 text-xs'
                  onClick={() => {
                    const delta =
                      PULSE_DELTAS[pulseStepRef.current % PULSE_DELTAS.length]
                    pulseStepRef.current += 1
                    setLiveCount((c) => Math.max(320, c + delta))
                    toast.info(
                      `Sampled active cohort (${delta >= 0 ? `+${delta}` : delta} visitors).`
                    )
                  }}
                >
                  Pulse sample
                </Button>
              </div>
              <p className='text-xs text-muted-foreground'>
                Top route: /products/studio-anc (112 active)
              </p>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>LCP (P75)</CardTitle>
              <Gauge
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-1.5'>
              <div className='flex items-center justify-between'>
                <span className='text-2xl font-bold tabular-nums'>1.42s</span>
                <StatusBadge label='Good' tone='success' />
              </div>
              <p className='text-xs text-muted-foreground'>
                Target threshold &le; 2.50s
              </p>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>INP / CLS</CardTitle>
              <Activity
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-1.5'>
              <div className='flex items-center justify-between'>
                <span className='text-2xl font-bold tabular-nums'>
                  68ms / 0.02
                </span>
                <StatusBadge label='Good' tone='success' />
              </div>
              <p className='text-xs text-muted-foreground'>
                98.6% compliant sessions
              </p>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Q4 Signup Goal
              </CardTitle>
              <Button
                type='button'
                size='icon'
                variant='ghost'
                aria-label='Log signup batch'
                disabled={goalPct >= 100}
                className='size-8'
                onClick={() => {
                  if (goalPct >= 100) return
                  const next = Math.min(100, goalPct + 5)
                  setGoalPct(next)
                  toast.success(
                    next >= 100
                      ? 'Q4 signup goal reached 100%.'
                      : 'Updated goal milestone tracker.'
                  )
                }}
              >
                <Plus className='size-3.5' aria-hidden='true' />
              </Button>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='text-2xl font-bold tabular-nums'>{goalPct}%</div>
              <Progress value={goalPct} className='h-2' />
              <p className='text-xs text-muted-foreground'>
                Target: 25,000 net activated teams
              </p>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-6'>
            <ChartCard
              title='Bounce Rate Trajectory'
              description='Downward trend after Checkout V3 launch'
              caption='Area chart of daily website bounce rate percentages'
            >
              <ResponsiveContainer width='100%' height={200}>
                <AreaChart data={BOUNCE_SERIES}>
                  <XAxis
                    dataKey='d'
                    stroke='var(--muted-foreground)'
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    width={36}
                    domain={[30, 38]}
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
                    dataKey='rate'
                    stroke='var(--primary)'
                    fill='var(--primary)'
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-6'>
            <ChartCard
              title='Traffic Sources'
              description='Attributed inbound share'
              caption='Donut chart breaking down inbound traffic into Organic, Direct, Social, and Email'
            >
              <div className='flex flex-col items-center gap-4 sm:flex-row'>
                <div className='h-[180px] w-full max-w-[190px]'>
                  <ResponsiveContainer width='100%' height={180}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={ANALYTICS_TRAFFIC_PIE}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={48}
                        outerRadius={74}
                        paddingAngle={3}
                      >
                        {ANALYTICS_TRAFFIC_PIE.map((s) => (
                          <Cell key={s.name} fill={s.fill} />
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
                  {ANALYTICS_TRAFFIC_PIE.map((s) => (
                    <li
                      key={s.name}
                      className='flex items-center justify-between gap-2'
                    >
                      <span className='flex items-center gap-2 text-muted-foreground'>
                        <span
                          className='size-2.5 rounded-full'
                          style={{ backgroundColor: s.fill }}
                          aria-hidden='true'
                        />
                        {s.name}
                      </span>
                      <span className='font-medium tabular-nums'>
                        {s.value}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-5'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Device & Geo Split
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BarList
                items={[
                  {
                    label: 'Desktop Chrome/Safari',
                    valueLabel: '64%',
                    percent: 64,
                  },
                  {
                    label: 'Mobile iOS/Android',
                    valueLabel: '31%',
                    percent: 31,
                  },
                  { label: 'Tablet', valueLabel: '5%', percent: 5 },
                ]}
              />
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-7'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Weekly Cohort Retention
              </CardTitle>
            </CardHeader>
            <CardContent className='px-0'>
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Cohort</TableHead>
                      <TableHead className='text-end'>W0</TableHead>
                      <TableHead className='text-end'>W1</TableHead>
                      <TableHead className='text-end'>W2</TableHead>
                      <TableHead className='text-end'>W3</TableHead>
                      <TableHead className='pe-6 text-end'>W4</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ANALYTICS_COHORTS.map((c) => (
                      <TableRow key={c.cohort}>
                        <TableCell className='ps-6 font-medium'>
                          {c.cohort}
                        </TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {c.w0}
                        </TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {c.w1}
                        </TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {c.w2}
                        </TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {c.w3}
                        </TableCell>
                        <TableCell className='pe-6 text-end font-semibold tabular-nums'>
                          {c.w4}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}
