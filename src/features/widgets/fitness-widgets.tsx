import { useEffect, useState } from 'react'
import {
  Activity,
  Droplets,
  Flame,
  Footprints,
  HeartPulse,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Timer,
  Zap,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { BarList } from '@/components/dashboard/bar-list'
import { ChartCard } from '@/components/dashboard/chart-card'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  FITNESS_DAILY_ACTIVITY,
  FITNESS_HEART_RATE,
  FITNESS_WEEKLY_DISTANCE,
  FITNESS_WEIGHT_SERIES,
} from './widgets-data'
import { WidgetsHeader } from './widgets-header'

export function FitnessWidgetsGallery() {
  const [selectedDayId, setSelectedDayId] = useState(
    FITNESS_DAILY_ACTIVITY[1].id
  )
  const [timerRunning, setTimerRunning] = useState(false)
  const [seconds, setSeconds] = useState(1420)
  const [workouts, setWorkouts] = useState([
    { id: 'w1', label: 'Morning 5K Tempo Run', done: true },
    { id: 'w2', label: 'Core Stability & Mobility (20m)', done: false },
    { id: 'w3', label: 'Evening Recovery Walk', done: false },
  ])
  const [newWorkout, setNewWorkout] = useState('')
  const [cheered, setCheered] = useState<Set<string>>(new Set(['Nadia']))

  useEffect(() => {
    if (!timerRunning) return
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(timer)
  }, [timerRunning])

  const formattedClock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
  const activeDay =
    FITNESS_DAILY_ACTIVITY.find((d) => d.id === selectedDayId) ??
    FITNESS_DAILY_ACTIVITY[0]

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <WidgetsHeader active='fitness' />

        <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
          <Card className='relative overflow-hidden border-0 bg-gradient-to-br from-slate-900 via-slate-800 to-zinc-900 text-white shadow-none xl:col-span-2'>
            <CardContent className='flex h-full flex-col justify-between gap-4 py-6'>
              <div className='space-y-1.5'>
                <span className='inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/90'>
                  <Activity className='size-3' aria-hidden='true' />
                  Week of Nov 23 to 29
                </span>
                <h2 className='text-xl font-bold tracking-tight'>
                  Ignite your momentum
                </h2>
                <p className='max-w-md text-xs leading-relaxed text-white/75'>
                  Daily habits that compound into lasting results. Keep your
                  streak alive with guided interval sessions.
                </p>
              </div>
              <div className='flex flex-wrap items-center gap-2'>
                <Button
                  type='button'
                  size='sm'
                  variant='secondary'
                  onClick={() => {
                    const next = !timerRunning
                    setTimerRunning(next)
                    toast.success(
                      next ? 'Workout timer started.' : 'Workout timer paused.'
                    )
                  }}
                  className='gap-1.5 bg-white text-slate-900 hover:bg-white/90'
                >
                  {timerRunning ? (
                    <Pause className='size-3.5' aria-hidden='true' />
                  ) : (
                    <Play className='size-3.5' aria-hidden='true' />
                  )}
                  {timerRunning ? 'Pause workout' : 'Start workout'}
                </Button>
                <span className='text-xs text-white/75'>
                  Current elapsed: {formattedClock}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Sleep</CardTitle>
              <Moon
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='text-2xl font-bold tabular-nums'>7h 32m</div>
              <Progress value={94} className='h-2' />
              <p className='text-xs text-muted-foreground'>
                94% of 8h goal · 96m deep
              </p>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Active time</CardTitle>
              <Zap className='size-4 text-primary' aria-hidden='true' />
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='text-2xl font-bold tabular-nums'>58 min</div>
              <Progress value={97} className='h-2' />
              <p className='text-xs text-muted-foreground'>
                97% of 60 min daily goal
              </p>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
          <Card className='shadow-none xl:col-span-2'>
            <CardHeader className='space-y-3 pb-3'>
              <div className='flex items-center justify-between gap-2'>
                <div>
                  <CardTitle className='text-base font-semibold'>
                    Daily activity
                  </CardTitle>
                  <p className='text-xs text-muted-foreground'>
                    Week of Nov 23 to 29
                  </p>
                </div>
                <span className='text-xs font-medium text-muted-foreground tabular-nums'>
                  {activeDay.steps.toLocaleString()} steps
                </span>
              </div>
              <div className='grid grid-cols-7 gap-1.5'>
                {FITNESS_DAILY_ACTIVITY.map((d) => {
                  const selected = d.id === activeDay.id
                  return (
                    <button
                      key={d.id}
                      type='button'
                      aria-pressed={selected}
                      aria-label={`${d.dayLabel} ${d.dateNum}`}
                      onClick={() => setSelectedDayId(d.id)}
                      className={cn(
                        'flex flex-col items-center rounded-lg border py-1.5 text-xs transition-colors',
                        selected
                          ? 'border-foreground bg-foreground text-background'
                          : 'bg-background hover:bg-muted'
                      )}
                    >
                      <span className='text-[10px] opacity-80'>
                        {d.dayLabel}
                      </span>
                      <span className='font-semibold tabular-nums'>
                        {d.dateNum}
                      </span>
                    </button>
                  )
                })}
              </div>
            </CardHeader>
            <CardContent className='grid gap-4 sm:grid-cols-2'>
              <div className='space-y-2.5 text-xs'>
                <div className='space-y-1'>
                  <div className='flex items-center justify-between'>
                    <span className='flex items-center gap-1.5 font-medium'>
                      <Footprints
                        className='size-3.5 text-muted-foreground'
                        aria-hidden='true'
                      />
                      Steps
                    </span>
                    <span className='tabular-nums'>
                      {activeDay.steps.toLocaleString()} /{' '}
                      {activeDay.stepsGoal.toLocaleString()}
                    </span>
                  </div>
                  <Progress
                    value={Math.min(
                      100,
                      Math.round((activeDay.steps / activeDay.stepsGoal) * 100)
                    )}
                    className='h-1.5'
                  />
                </div>
                <div className='space-y-1'>
                  <div className='flex items-center justify-between'>
                    <span className='flex items-center gap-1.5 font-medium'>
                      <Flame
                        className='size-3.5 text-muted-foreground'
                        aria-hidden='true'
                      />
                      Active calories
                    </span>
                    <span className='tabular-nums'>
                      {activeDay.calories} / {activeDay.caloriesGoal} kcal
                    </span>
                  </div>
                  <Progress
                    value={Math.min(
                      100,
                      Math.round(
                        (activeDay.calories / activeDay.caloriesGoal) * 100
                      )
                    )}
                    className='h-1.5'
                  />
                </div>
                <div className='space-y-1'>
                  <div className='flex items-center justify-between'>
                    <span className='flex items-center gap-1.5 font-medium'>
                      <Droplets
                        className='size-3.5 text-muted-foreground'
                        aria-hidden='true'
                      />
                      Water
                    </span>
                    <span className='tabular-nums'>
                      {activeDay.waterLiters} / {activeDay.waterGoal} L
                    </span>
                  </div>
                  <Progress
                    value={Math.min(
                      100,
                      Math.round(
                        (activeDay.waterLiters / activeDay.waterGoal) * 100
                      )
                    )}
                    className='h-1.5'
                  />
                </div>
                <div className='space-y-1'>
                  <div className='flex items-center justify-between'>
                    <span className='flex items-center gap-1.5 font-medium'>
                      <Sparkles
                        className='size-3.5 text-muted-foreground'
                        aria-hidden='true'
                      />
                      Mindfulness
                    </span>
                    <span className='tabular-nums'>
                      {activeDay.mindfulnessMin} / {activeDay.mindfulnessGoal}{' '}
                      min
                    </span>
                  </div>
                  <Progress
                    value={Math.min(
                      100,
                      Math.round(
                        (activeDay.mindfulnessMin / activeDay.mindfulnessGoal) *
                          100
                      )
                    )}
                    className='h-1.5'
                  />
                </div>
              </div>

              <div className='min-w-0'>
                <ResponsiveContainer width='100%' height={150}>
                  <BarChart data={activeDay.hourly}>
                    <XAxis
                      dataKey='hr'
                      stroke='var(--muted-foreground)'
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      width={28}
                      stroke='var(--muted-foreground)'
                      fontSize={10}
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
                      dataKey='active'
                      fill='var(--primary)'
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Workout timer
              </CardTitle>
              <Timer
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='font-mono text-2xl font-bold tabular-nums'>
                {formattedClock}
              </div>
              <p className='text-xs text-muted-foreground'>
                Zone 2 endurance interval
              </p>
              <div className='flex gap-1.5'>
                <Button
                  type='button'
                  size='sm'
                  className='h-8 flex-1 gap-1'
                  onClick={() => setTimerRunning((r) => !r)}
                >
                  {timerRunning ? (
                    <Pause className='size-3.5' aria-hidden='true' />
                  ) : (
                    <Play className='size-3.5' aria-hidden='true' />
                  )}
                  {timerRunning ? 'Pause' : 'Start'}
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant='outline'
                  aria-label='Reset workout timer'
                  className='size-8'
                  onClick={() => {
                    setTimerRunning(false)
                    setSeconds(0)
                  }}
                >
                  <RotateCcw className='size-3.5' aria-hidden='true' />
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Distance today
              </CardTitle>
              <Footprints
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='text-2xl font-bold tabular-nums'>3.37 km</div>
              <Progress value={67} className='h-2' />
              <p className='text-xs text-muted-foreground'>
                1.63 km left to your 5 km goal
              </p>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-4'>
            <ChartCard
              title='Heart rate'
              description='Avg 92 bpm · Peak 176 bpm · Resting 58'
              caption='Area chart showing daily heart rate curve in beats per minute'
            >
              <ResponsiveContainer width='100%' height={180}>
                <AreaChart data={FITNESS_HEART_RATE}>
                  <XAxis
                    dataKey='time'
                    stroke='var(--muted-foreground)'
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    width={32}
                    stroke='var(--muted-foreground)'
                    fontSize={10}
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
                    dataKey='bpm'
                    stroke='var(--primary)'
                    fill='var(--primary)'
                    fillOpacity={0.22}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-4'>
            <ChartCard
              title='Weekly distance'
              description='Total 48.6 km logged this week'
              caption='Bar chart of daily running and walking distances in kilometers'
            >
              <ResponsiveContainer width='100%' height={180}>
                <BarChart data={FITNESS_WEEKLY_DISTANCE}>
                  <XAxis
                    dataKey='day'
                    stroke='var(--muted-foreground)'
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    width={28}
                    stroke='var(--muted-foreground)'
                    fontSize={10}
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
                    dataKey='km'
                    fill='var(--chart-1)'
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-4'>
            <ChartCard
              title='Body weight'
              description='71.8 kg · Target 70.0 kg'
              caption='Area chart of weekly body weight in kilograms'
            >
              <ResponsiveContainer width='100%' height={180}>
                <AreaChart data={FITNESS_WEIGHT_SERIES}>
                  <XAxis
                    dataKey='wk'
                    stroke='var(--muted-foreground)'
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    width={32}
                    domain={['dataMin - 1', 'dataMax + 1']}
                    stroke='var(--muted-foreground)'
                    fontSize={10}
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
                    dataKey='kg'
                    stroke='var(--chart-2)'
                    fill='var(--chart-2)'
                    fillOpacity={0.22}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='shadow-none lg:col-span-5'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Today&apos;s Workouts
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!newWorkout.trim()) return
                  setWorkouts((prev) => [
                    ...prev,
                    {
                      id: `w-${Date.now()}`,
                      label: newWorkout.trim(),
                      done: false,
                    },
                  ])
                  setNewWorkout('')
                }}
                className='flex gap-2'
              >
                <Input
                  value={newWorkout}
                  onChange={(e) => setNewWorkout(e.target.value)}
                  placeholder='Add session...'
                  aria-label='Add workout session'
                  className='h-8'
                />
                <Button type='submit' size='sm' aria-label='Add workout'>
                  <Plus className='size-4' aria-hidden='true' />
                </Button>
              </form>
              {workouts.map((w) => (
                <label
                  key={w.id}
                  className='flex cursor-pointer items-center gap-2.5 rounded-md border p-2.5 text-sm'
                >
                  <Checkbox
                    checked={w.done}
                    onCheckedChange={(v) =>
                      setWorkouts((prev) =>
                        prev.map((row) =>
                          row.id === w.id ? { ...row, done: Boolean(v) } : row
                        )
                      )
                    }
                  />
                  <span className={w.done ? 'line-through opacity-60' : ''}>
                    {w.label}
                  </span>
                </label>
              ))}
            </CardContent>
          </Card>

          <Card className='shadow-none lg:col-span-4'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Nutrition
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BarList
                items={[
                  { label: 'Protein', valueLabel: '168g / 250g', percent: 67 },
                  {
                    label: 'Complex Carbs',
                    valueLabel: '96g / 140g',
                    percent: 69,
                  },
                  {
                    label: 'Healthy Fats',
                    valueLabel: '58g / 70g',
                    percent: 83,
                  },
                  {
                    label: 'Hydration',
                    valueLabel: '2.4L / 3.0L',
                    percent: 80,
                  },
                ]}
              />
            </CardContent>
          </Card>

          <Card className='shadow-none lg:col-span-3'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>Friends</CardTitle>
              <HeartPulse
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-2.5 text-xs'>
              {[
                { name: 'Nadia', stat: '9.2 km run' },
                { name: 'Jonas', stat: '520 kcal burn' },
                { name: 'Sofia', stat: '10,400 steps' },
              ].map((fr) => {
                const isCheered = cheered.has(fr.name)
                return (
                  <div
                    key={fr.name}
                    className='flex items-center justify-between rounded-md border p-2.5'
                  >
                    <div>
                      <div className='font-semibold'>{fr.name}</div>
                      <div className='text-muted-foreground'>{fr.stat}</div>
                    </div>
                    <Button
                      type='button'
                      size='sm'
                      aria-pressed={isCheered}
                      variant={isCheered ? 'secondary' : 'outline'}
                      className='h-7 gap-1 text-xs'
                      onClick={() => {
                        const willCheer = !cheered.has(fr.name)
                        setCheered((prev) => {
                          const next = new Set(prev)
                          if (willCheer) next.add(fr.name)
                          else next.delete(fr.name)
                          return next
                        })
                        if (willCheer) {
                          toast.success(`Sent cheer to ${fr.name}!`)
                        } else {
                          toast.info(`Removed cheer for ${fr.name}.`)
                        }
                      }}
                    >
                      <Sparkles className='size-3' aria-hidden='true' />
                      {isCheered ? 'Cheered' : 'Cheer'}
                    </Button>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}
