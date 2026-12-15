import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  Award,
  BookOpen,
  ChevronDown,
  Clock,
  GraduationCap,
  LayoutGrid,
  List,
  PlayCircle,
  Search,
  Trophy,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { createDummyImage } from '@/lib/dummy-image'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Input } from '@/components/ui/input'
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
import { ChartCard } from '@/components/dashboard/chart-card'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  ACADEMY_COURSES,
  ACADEMY_STUDY_SERIES,
  COURSE_CURRICULUM,
} from './academy-data'

const LEADERBOARD = [
  { name: 'Nadia Kusuma', points: '2,480 pts', streak: '14d streak' },
  { name: 'Jonas Park', points: '2,190 pts', streak: '11d streak' },
  { name: 'Sofia Almeida', points: '1,940 pts', streak: '9d streak' },
]

const LEARNING_PATH = [
  { step: '1. Semantic Design Tokens', status: 'Completed', progress: 100 },
  { step: '2. Composable Table Patterns', status: 'In progress', progress: 68 },
  { step: '3. Automated Visual QA', status: 'Up next', progress: 20 },
]

export function AcademyOverview() {
  const [cohortSearch, setCohortSearch] = useState('')
  const filteredCohorts = useMemo(() => {
    const q = cohortSearch.trim().toLowerCase()
    if (!q) return ACADEMY_COURSES
    return ACADEMY_COURSES.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    )
  }, [cohortSearch])

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Academy & Learning'
          description='Learner engagement, cohort completion metrics, and upcoming workshop sessions.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <DateRangePicker />
              <Button asChild size='sm'>
                <Link to='/dashboards/academy/courses'>Browse courses</Link>
              </Button>
            </div>
          }
        />

        <Card className='border-primary/20 bg-primary/5 shadow-none'>
          <CardContent className='flex flex-col justify-between gap-4 pt-5 sm:flex-row sm:items-center'>
            <div className='space-y-1'>
              <Badge variant='secondary'>Welcome back</Badge>
              <h2 className='text-lg font-bold tracking-tight'>
                Continue Design Systems Architecture in Tailwind v4
              </h2>
              <p className='text-xs text-muted-foreground'>
                74% complete · Next up: Module 2 — Keyboard focus rings & ARIA
                roles
              </p>
            </div>
            <Button asChild size='sm' className='shrink-0 gap-1.5'>
              <Link to='/dashboards/academy/course-detail'>
                <PlayCircle className='size-4' aria-hidden='true' />
                Resume course
              </Link>
            </Button>
          </CardContent>
        </Card>

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Active Learners'
            value='5,190'
            delta='+11.4% monthly cohorts'
            deltaTone='positive'
            icon={<GraduationCap className='size-4' />}
          />
          <KpiCard
            title='Completion Rate'
            value='78.4%'
            delta='+4.2 pts vs last term'
            deltaTone='positive'
            icon={<BookOpen className='size-4' />}
          />
          <KpiCard
            title='Study Hours (7D)'
            value='21.6h'
            delta='3.1h daily average'
            deltaTone='neutral'
            icon={<Clock className='size-4' />}
          />
          <KpiCard
            title='Certificates Issued'
            value='842'
            delta='+64 issued this week'
            deltaTone='positive'
            icon={<Award className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-6'>
            <ChartCard
              title='Weekly Study Time'
              description='Daily completed lesson hours'
              caption='Bar chart of daily academy study hours across one week'
            >
              <ResponsiveContainer width='100%' height={240}>
                <BarChart data={ACADEMY_STUDY_SERIES}>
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
                    unit='h'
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
                    dataKey='hours'
                    fill='var(--primary)'
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <Card className='min-w-0 shadow-none lg:col-span-3'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Learning Path
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              {LEARNING_PATH.map((track) => (
                <div key={track.step} className='space-y-1.5 text-xs'>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='font-medium'>{track.step}</span>
                    <span className='text-muted-foreground tabular-nums'>
                      {track.progress}%
                    </span>
                  </div>
                  <Progress value={track.progress} className='h-1.5' />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-3'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Leaderboard
              </CardTitle>
              <Trophy className='size-4 text-amber-500' aria-hidden='true' />
            </CardHeader>
            <CardContent className='space-y-3'>
              {LEADERBOARD.map((entry, idx) => (
                <div
                  key={entry.name}
                  className='flex items-center justify-between gap-2 text-xs'
                >
                  <div className='flex min-w-0 items-center gap-2'>
                    <Badge variant='outline' className='px-1.5 text-[10px]'>
                      #{idx + 1}
                    </Badge>
                    <div className='min-w-0'>
                      <div className='truncate font-semibold'>{entry.name}</div>
                      <div className='text-[11px] text-muted-foreground'>
                        {entry.streak}
                      </div>
                    </div>
                  </div>
                  <span className='font-semibold tabular-nums'>
                    {entry.points}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
            <CardTitle className='text-base font-semibold'>
              Enrolled Cohorts
            </CardTitle>
            <div className='relative w-full sm:w-56'>
              <Search
                className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                aria-hidden='true'
              />
              <Input
                value={cohortSearch}
                onChange={(e) => setCohortSearch(e.target.value)}
                placeholder='Search cohorts...'
                aria-label='Search enrolled cohorts'
                className='h-9 ps-8'
              />
            </div>
          </CardHeader>
          <CardContent className='px-0'>
            {filteredCohorts.length === 0 ? (
              <div className='px-6 pb-4'>
                <DataState
                  variant='filtered-empty'
                  title='No matching cohorts'
                  description='Adjust your cohort search filter.'
                  actionLabel='Reset filter'
                  onAction={() => setCohortSearch('')}
                />
              </div>
            ) : (
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Course</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Instructor</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead className='pe-6 text-end'>Duration</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCohorts.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className='ps-6 font-medium'>
                          <Link
                            to='/dashboards/academy/course-detail'
                            className='hover:underline'
                          >
                            {c.title}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Badge variant='secondary'>{c.category}</Badge>
                        </TableCell>
                        <TableCell>{c.instructor}</TableCell>
                        <TableCell className='min-w-28'>
                          <div className='flex items-center gap-2'>
                            <Progress value={c.progress} className='h-2' />
                            <span className='text-xs tabular-nums'>
                              {c.progress}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className='pe-6 text-end tabular-nums'>
                          {c.duration}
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

export function AcademyCourses() {
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(
    new Set(['crs-01', 'crs-03'])
  )

  const filtered = useMemo(
    () =>
      ACADEMY_COURSES.filter(
        (c) =>
          (category === 'all' || c.category === category) &&
          (c.title.toLowerCase().includes(query.toLowerCase()) ||
            c.instructor.toLowerCase().includes(query.toLowerCase()))
      ),
    [query, category]
  )

  const toggleEnroll = (id: string, title: string) => {
    setEnrolledIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
        toast.info(`Left "${title}".`)
      } else {
        next.add(id)
        toast.success(`Enrolled in "${title}" (demo).`)
      }
      return next
    })
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Course Catalog'
          description='Explore instructor-led engineering, AI, and design tracks.'
          actions={
            <div className='flex items-center gap-1'>
              <Button
                type='button'
                size='icon'
                variant={view === 'grid' ? 'default' : 'outline'}
                aria-label='Course grid view'
                onClick={() => setView('grid')}
              >
                <LayoutGrid className='size-4' aria-hidden='true' />
              </Button>
              <Button
                type='button'
                size='icon'
                variant={view === 'list' ? 'default' : 'outline'}
                aria-label='Course list view'
                onClick={() => setView('list')}
              >
                <List className='size-4' aria-hidden='true' />
              </Button>
            </div>
          }
        />

        <div className='flex flex-wrap items-center gap-2'>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search courses or instructors...'
            aria-label='Search courses'
            className='h-9 w-full sm:w-64'
          />
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger aria-label='Filter category' className='h-9 w-44'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All categories</SelectItem>
              <SelectItem value='Design Systems'>Design Systems</SelectItem>
              <SelectItem value='Frontend Eng'>Frontend Eng</SelectItem>
              <SelectItem value='Analytics'>Analytics</SelectItem>
              <SelectItem value='AI Engineering'>AI Engineering</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <DataState
            variant='filtered-empty'
            title='No matching courses'
            description='Clear filters to view all 8 curriculum courses.'
            actionLabel='Reset filters'
            onAction={() => {
              setQuery('')
              setCategory('all')
            }}
          />
        ) : (
          <div
            className={
              view === 'grid'
                ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3'
                : 'space-y-3'
            }
          >
            {filtered.map((course) => {
              const isEnrolled = enrolledIds.has(course.id)
              return (
                <Card
                  key={course.id}
                  className='flex flex-col justify-between overflow-hidden shadow-none'
                >
                  <div>
                    <img
                      src={createDummyImage({
                        title: course.title,
                        subtitle: `${course.category} · ${course.duration}`,
                        variant: 'course',
                        width: 520,
                        height: 240,
                      })}
                      alt={course.title}
                      className='h-36 w-full border-b object-cover'
                    />
                    <CardHeader className='space-y-1.5 pb-2'>
                      <div className='flex items-center gap-2'>
                        <Badge variant='secondary'>{course.category}</Badge>
                        <Badge variant='outline'>{course.level}</Badge>
                      </div>
                      <CardTitle className='text-base font-semibold'>
                        {course.title}
                      </CardTitle>
                      <CardDescription className='text-xs'>
                        {course.instructor} · {course.duration} ·{' '}
                        {course.enrolled.toLocaleString('en-US')} learners
                      </CardDescription>
                    </CardHeader>
                    <CardContent className='pb-3'>
                      <div className='mb-1 flex justify-between text-[11px] text-muted-foreground'>
                        <span>Completion</span>
                        <span className='tabular-nums'>{course.progress}%</span>
                      </div>
                      <Progress value={course.progress} className='h-1.5' />
                    </CardContent>
                  </div>
                  <CardFooter className='justify-between gap-2 border-t pt-3'>
                    <Button asChild size='sm' variant='outline'>
                      <Link to='/dashboards/academy/course-detail'>
                        Curriculum
                      </Link>
                    </Button>
                    <Button
                      type='button'
                      size='sm'
                      variant={isEnrolled ? 'secondary' : 'default'}
                      onClick={() => toggleEnroll(course.id, course.title)}
                    >
                      {isEnrolled ? 'Enrolled' : 'Enroll now'}
                    </Button>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        )}
      </Main>
    </>
  )
}

export function AcademyCourseDetail() {
  const [lessons, setLessons] = useState(COURSE_CURRICULUM)
  const [showMoreAbout, setShowMoreAbout] = useState(false)
  const completed = lessons.filter((l) => l.done).length
  const pct = Math.round((completed / lessons.length) * 100)

  const modules = useMemo(() => {
    const groups = new Map<string, typeof lessons>()
    for (const item of lessons) {
      const list = groups.get(item.module) ?? []
      list.push(item)
      groups.set(item.module, list)
    }
    return [...groups.entries()]
  }, [lessons])

  const [openModules, setOpenModules] = useState<Record<string, boolean>>(
    () => {
      const init: Record<string, boolean> = {}
      for (const row of COURSE_CURRICULUM) {
        init[row.module] = true
      }
      return init
    }
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Design Systems Architecture in Tailwind v4'
          description='Instructor: Toby Belhome · Interactive syllabus modules & video stage'
          actions={
            <Button
              type='button'
              className='h-9 gap-1.5'
              onClick={() =>
                toast.info('Playing current lesson module (demo).')
              }
            >
              <PlayCircle className='size-4' aria-hidden='true' />
              Resume lesson
            </Button>
          }
        />

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='space-y-4 lg:col-span-7'>
            <Card className='overflow-hidden shadow-none'>
              <div className='relative'>
                <img
                  src={createDummyImage({
                    title: 'Design Systems Architecture in Tailwind v4',
                    subtitle: 'Module 2 · Keyboard Focus & Accessible Patterns',
                    variant: 'course',
                    width: 720,
                    height: 360,
                  })}
                  alt='Course video stage preview'
                  className='h-64 w-full border-b object-cover sm:h-80'
                />
                <Button
                  type='button'
                  size='sm'
                  className='absolute end-4 bottom-4 gap-1.5'
                  onClick={() =>
                    toast.info('Playing current lesson module (demo).')
                  }
                >
                  <PlayCircle className='size-4' />
                  Preview video
                </Button>
              </div>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  About this course
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3 text-sm text-muted-foreground'>
                <p>
                  Learn how enterprise teams structure semantic OKLCH design
                  tokens, responsive container layouts, and keyboard-first UI
                  primitives across multi-brand React dashboards.
                  {showMoreAbout &&
                    ' Includes downloadable Figma token specifications, accessible TanStack Table recipes, and CI Chromium regression playbooks.'}
                </p>
                <Button
                  type='button'
                  variant='link'
                  size='sm'
                  className='h-auto p-0 text-xs'
                  onClick={() => setShowMoreAbout((v) => !v)}
                >
                  {showMoreAbout ? 'Show less' : 'Show more'}
                </Button>
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Instructor
                </CardTitle>
              </CardHeader>
              <CardContent className='flex items-center gap-3'>
                <Avatar className='size-10 border'>
                  <AvatarFallback>TB</AvatarFallback>
                </Avatar>
                <div>
                  <div className='text-sm font-semibold'>Toby Belhome</div>
                  <div className='text-xs text-muted-foreground'>
                    Principal Design Systems Architect · 1,420 enrolled students
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className='h-fit shadow-none lg:col-span-5'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Completion Progress ({pct}%)
              </CardTitle>
              <CardDescription className='text-xs'>
                {completed} of {lessons.length} lessons completed
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <Progress value={pct} className='h-2' />

              <div className='space-y-2.5'>
                {modules.map(([modName, modLessons]) => {
                  const modDone = modLessons.filter((m) => m.done).length
                  const isOpen = openModules[modName] ?? true
                  return (
                    <Collapsible
                      key={modName}
                      open={isOpen}
                      onOpenChange={(open) =>
                        setOpenModules((prev) => ({ ...prev, [modName]: open }))
                      }
                      className='rounded-lg border'
                    >
                      <CollapsibleTrigger asChild>
                        <button
                          type='button'
                          className='flex w-full items-center justify-between gap-2 px-3 py-2.5 text-start text-sm font-semibold hover:bg-muted/40'
                        >
                          <span className='truncate'>{modName}</span>
                          <div className='flex shrink-0 items-center gap-2'>
                            <Badge variant='secondary' className='text-[10px]'>
                              {modDone}/{modLessons.length}
                            </Badge>
                            <ChevronDown
                              className={cn(
                                'size-4 text-muted-foreground transition-transform',
                                isOpen && 'rotate-180'
                              )}
                              aria-hidden='true'
                            />
                          </div>
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className='space-y-2 border-t p-2.5'>
                        {modLessons.map((item) => (
                          <label
                            key={item.id}
                            className='flex cursor-pointer items-center justify-between gap-3 rounded-md border p-2.5 text-xs hover:bg-muted/30'
                          >
                            <div className='flex items-center gap-2.5'>
                              <Checkbox
                                checked={item.done}
                                onCheckedChange={(v) =>
                                  setLessons((prev) =>
                                    prev.map((row) =>
                                      row.id === item.id
                                        ? { ...row, done: Boolean(v) }
                                        : row
                                    )
                                  )
                                }
                              />
                              <span
                                className={
                                  item.done
                                    ? 'line-through opacity-60'
                                    : 'font-medium'
                                }
                              >
                                {item.title}
                              </span>
                            </div>
                            <span className='text-muted-foreground tabular-nums'>
                              {item.duration}
                            </span>
                          </label>
                        ))}
                      </CollapsibleContent>
                    </Collapsible>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}
