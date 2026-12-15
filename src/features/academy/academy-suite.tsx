import { useMemo, useState } from 'react'
import { differenceInCalendarDays } from 'date-fns'
import { Link } from '@tanstack/react-router'
import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  Award,
  BookOpen,
  ChevronDown,
  Clock,
  GraduationCap,
  LayoutGrid,
  List,
  MoreHorizontal,
  PlayCircle,
  Search,
  Trophy,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import {
  Area,
  AreaChart,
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
import {
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  ACADEMY_COURSES,
  ACADEMY_MONTHLY_PROGRESS,
  ACADEMY_STUDY_SERIES,
  type AcademyCourseItem,
  type CourseLessonItem,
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
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 11, 1),
    to: new Date(2026, 11, 15),
  })
  const [cohortSearch, setCohortSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sorting, setSorting] = useState<SortingState>([])

  const scaleFactor = useMemo(() => {
    if (!range?.from || !range?.to) return 1
    const days = Math.max(1, differenceInCalendarDays(range.to, range.from) + 1)
    return Math.min(2, Math.max(0.4, Number((days / 15).toFixed(2))))
  }, [range])

  const scaledStudy = useMemo(
    () =>
      ACADEMY_STUDY_SERIES.map((item) => ({
        day: item.day,
        hours: Number((item.hours * scaleFactor).toFixed(1)),
      })),
    [scaleFactor]
  )

  const totalStudyHours = useMemo(
    () => scaledStudy.reduce((acc, s) => acc + s.hours, 0).toFixed(1),
    [scaledStudy]
  )

  const filteredCohorts = useMemo(() => {
    const q = cohortSearch.trim().toLowerCase()
    return ACADEMY_COURSES.filter(
      (c) =>
        (categoryFilter === 'all' || c.category === categoryFilter) &&
        (!q ||
          c.title.toLowerCase().includes(q) ||
          c.instructor.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q))
    )
  }, [cohortSearch, categoryFilter])

  const cohortColumns = useMemo<ColumnDef<AcademyCourseItem>[]>(
    () => [
      {
        accessorKey: 'title',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Course' />
        ),
        cell: ({ row }) => (
          <Link
            to='/dashboards/academy/course-detail'
            search={{ courseId: row.original.id }}
            className='font-medium hover:underline'
          >
            {row.original.title}
          </Link>
        ),
      },
      {
        accessorKey: 'category',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Category' />
        ),
        cell: ({ row }) => (
          <Badge variant='secondary'>{row.original.category}</Badge>
        ),
      },
      {
        accessorKey: 'instructor',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Instructor' />
        ),
      },
      {
        accessorKey: 'progress',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Progress' />
        ),
        cell: ({ row }) => (
          <div className='flex min-w-28 items-center gap-2'>
            <Progress value={row.original.progress} className='h-2' />
            <span className='text-xs tabular-nums'>
              {row.original.progress}%
            </span>
          </div>
        ),
      },
      {
        accessorKey: 'duration',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Duration' />
        ),
        cell: ({ row }) => (
          <span className='tabular-nums'>{row.original.duration}</span>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className='flex items-center justify-end gap-1'>
            <Button asChild size='sm' variant='outline'>
              <Link
                to='/dashboards/academy/course-detail'
                search={{ courseId: row.original.id }}
              >
                Continue
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  className='size-7'
                  aria-label={`Open menu for ${row.original.title}`}
                >
                  <MoreHorizontal className='size-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem asChild>
                  <Link
                    to='/dashboards/academy/course-detail'
                    search={{ courseId: row.original.id }}
                  >
                    Open curriculum
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    toast.success(
                      `Downloaded syllabus summary for "${row.original.title}".`
                    )
                  }
                >
                  Download syllabus
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    []
  )

  const table = useReactTable({
    data: filteredCohorts,
    columns: cohortColumns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 5 } },
  })

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Academy & Learning'
          description='Learner engagement, cohort completion progress, and upcoming workshop sessions.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <DateRangePicker value={range} onChange={setRange} />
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
                74% complete · Next up: Module 2 — Keyboard focus rings &amp;
                ARIA roles
              </p>
            </div>
            <Button asChild size='sm' className='shrink-0 gap-1.5'>
              <Link
                to='/dashboards/academy/course-detail'
                search={{ courseId: 'crs-01' }}
              >
                <PlayCircle className='size-4' aria-hidden='true' />
                Resume course
              </Link>
            </Button>
          </CardContent>
        </Card>

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Active Learners'
            value={Math.round(5190 * (0.9 + scaleFactor * 0.1)).toLocaleString(
              'en-US'
            )}
            delta='+11.4% monthly cohorts'
            deltaTone='positive'
            icon={<GraduationCap className='size-4' />}
          />
          <KpiCard
            title='Student Success Rate'
            value='78.4%'
            delta='+4.2 pts vs last term'
            deltaTone='positive'
            icon={<BookOpen className='size-4' />}
          />
          <KpiCard
            title='Study Hours'
            value={`${totalStudyHours}h`}
            delta={`${(Number(totalStudyHours) / 7).toFixed(1)}h daily average`}
            deltaTone='neutral'
            icon={<Clock className='size-4' />}
          />
          <KpiCard
            title='Certificates Issued'
            value={String(Math.round(842 * (0.85 + scaleFactor * 0.15)))}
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
              caption='Bar chart of daily academy study hours across the selected window'
            >
              <ResponsiveContainer width='100%' height={230}>
                <BarChart data={scaledStudy}>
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
                    name='Study Hours'
                    fill='var(--primary)'
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-6'>
            <ChartCard
              title='Course Progress by Month'
              description='Completed certifications vs active cohorts (Jul–Dec)'
              caption='Area chart tracking monthly course completions and in-progress cohort velocity'
            >
              <ResponsiveContainer width='100%' height={230}>
                <AreaChart data={ACADEMY_MONTHLY_PROGRESS}>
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
                  <Area
                    isAnimationActive={false}
                    type='monotone'
                    dataKey='inProgress'
                    name='In Progress'
                    stroke='var(--chart-2)'
                    fill='var(--chart-2)'
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                  <Area
                    isAnimationActive={false}
                    type='monotone'
                    dataKey='completed'
                    name='Completed'
                    stroke='var(--primary)'
                    fill='var(--primary)'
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
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Progress Statistics &amp; Learning Path
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              {LEARNING_PATH.map((track) => (
                <div key={track.step} className='space-y-1.5 text-xs'>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='font-medium'>{track.step}</span>
                    <span className='text-muted-foreground tabular-nums'>
                      {track.status} · {track.progress}%
                    </span>
                  </div>
                  <Progress value={track.progress} className='h-1.5' />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-6'>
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
            <div className='flex flex-wrap items-center gap-2'>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger
                  aria-label='Filter cohort category'
                  className='h-8 w-40 text-xs'
                >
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
              <div className='relative w-48 sm:w-56'>
                <Search
                  className='pointer-events-none absolute start-2.5 top-2 size-3.5 text-muted-foreground'
                  aria-hidden='true'
                />
                <Input
                  value={cohortSearch}
                  onChange={(e) => setCohortSearch(e.target.value)}
                  placeholder='Search cohorts...'
                  aria-label='Search enrolled cohorts'
                  className='h-8 ps-8 text-xs'
                />
              </div>
              <Button asChild size='sm' variant='outline' className='h-8'>
                <Link to='/dashboards/academy/courses'>View all</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className='space-y-4 px-0'>
            {filteredCohorts.length === 0 ? (
              <div className='px-6 pb-4'>
                <DataState
                  variant='filtered-empty'
                  title='No matching cohorts'
                  description='Adjust your category or cohort search filter.'
                  actionLabel='Reset filter'
                  onAction={() => {
                    setCategoryFilter('all')
                    setCohortSearch('')
                  }}
                />
              </div>
            ) : (
              <>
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
                <div className='px-4'>
                  <DataTablePagination table={table} />
                </div>
              </>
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
          description='Explore instructor-led engineering, AI, analytics, and design tracks.'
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
              return view === 'list' ? (
                <Card
                  key={course.id}
                  className='flex flex-col overflow-hidden shadow-none sm:flex-row'
                >
                  <img
                    src={createDummyImage({
                      title: course.title,
                      subtitle: `${course.category} · ${course.duration}`,
                      variant: 'course',
                      width: 360,
                      height: 220,
                    })}
                    alt={course.title}
                    className='h-36 w-full shrink-0 border-b object-cover sm:h-auto sm:w-52 sm:border-e sm:border-b-0'
                  />
                  <div className='flex flex-1 flex-col justify-between p-4'>
                    <div className='space-y-2'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <Badge variant='secondary'>{course.category}</Badge>
                        <Badge variant='outline'>{course.level}</Badge>
                        <span className='ms-auto text-xs text-muted-foreground tabular-nums'>
                          {course.duration} ·{' '}
                          {course.enrolled.toLocaleString('en-US')} learners
                        </span>
                      </div>
                      <h3 className='text-base font-semibold'>
                        {course.title}
                      </h3>
                      <p className='text-xs text-muted-foreground'>
                        Instructor: {course.instructor} · {course.summary}
                      </p>
                    </div>
                    <div className='mt-3 flex flex-wrap items-center justify-between gap-4 border-t pt-3'>
                      <div className='flex min-w-36 items-center gap-2 text-xs'>
                        <Progress value={course.progress} className='h-1.5' />
                        <span className='tabular-nums'>{course.progress}%</span>
                      </div>
                      <div className='flex items-center gap-2'>
                        <Button asChild size='sm' variant='outline'>
                          <Link
                            to='/dashboards/academy/course-detail'
                            search={{ courseId: course.id }}
                          >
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
                      </div>
                    </div>
                  </div>
                </Card>
              ) : (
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
                      <Link
                        to='/dashboards/academy/course-detail'
                        search={{ courseId: course.id }}
                      >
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

function buildCourseCurriculum(course: AcademyCourseItem): CourseLessonItem[] {
  if (course.curriculum) return course.curriculum
  return [
    {
      id: `${course.id}-l1`,
      module: `1. ${course.category} Foundations`,
      title: `Core mental models & architecture`,
      duration: '22m',
      done: true,
    },
    {
      id: `${course.id}-l2`,
      module: `1. ${course.category} Foundations`,
      title: `Production workflow walkthrough`,
      duration: '26m',
      done: course.progress > 50,
    },
    {
      id: `${course.id}-l3`,
      module: `2. Applied Implementation`,
      title: `Edge cases, observability & testing`,
      duration: '34m',
      done: false,
    },
    {
      id: `${course.id}-l4`,
      module: `2. Applied Implementation`,
      title: `Capstone rollout review`,
      duration: '29m',
      done: false,
    },
  ]
}

function AcademyCourseDetailContent({ course }: { course: AcademyCourseItem }) {
  const initialLessons = useMemo(() => buildCourseCurriculum(course), [course])
  const [lessons, setLessons] = useState<CourseLessonItem[]>(initialLessons)
  const [activeLessonId, setActiveLessonId] = useState<string>(
    () => initialLessons.find((l) => !l.done)?.id ?? initialLessons[0]?.id ?? ''
  )
  const [playerOpen, setPlayerOpen] = useState(false)
  const [showMoreAbout, setShowMoreAbout] = useState(false)

  const completed = lessons.filter((l) => l.done).length
  const pct = Math.round((completed / lessons.length) * 100)
  const activeLesson =
    lessons.find((l) => l.id === activeLessonId) ?? lessons[0]

  const modules = useMemo(() => {
    const groups = new Map<string, CourseLessonItem[]>()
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
      for (const row of initialLessons) {
        init[row.module] = true
      }
      return init
    }
  )

  const initials = course.instructor
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title={course.title}
          description={`Instructor: ${course.instructor} · ${course.duration} · Interactive syllabus modules & video stage`}
          actions={
            <Button
              type='button'
              className='h-9 gap-1.5'
              onClick={() => setPlayerOpen(true)}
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
                    title: course.title,
                    subtitle: `${activeLesson?.module ?? ''} · ${activeLesson?.title ?? ''}`,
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
                  onClick={() => setPlayerOpen(true)}
                >
                  <PlayCircle className='size-4' />
                  Preview video
                </Button>
              </div>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  About this course
                </CardTitle>
                <CardDescription className='text-xs'>
                  Active lesson: {activeLesson?.title} ({activeLesson?.duration}
                  )
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4 text-sm text-muted-foreground'>
                <p>
                  {course.summary}
                  {showMoreAbout &&
                    ' Includes downloadable Figma token specifications, accessible TanStack Table recipes, and CI Chromium regression playbooks.'}
                </p>
                <div className='space-y-1.5'>
                  <h3 className='text-xs font-semibold tracking-wide text-foreground uppercase'>
                    Who this course is for
                  </h3>
                  <ul className='list-disc space-y-1 ps-5 text-xs'>
                    {course.whoThisIsFor.map((target) => (
                      <li key={target}>{target}</li>
                    ))}
                  </ul>
                </div>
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
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div>
                  <div className='text-sm font-semibold'>
                    {course.instructor}
                  </div>
                  <div className='text-xs text-muted-foreground'>
                    {course.instructorRole} ·{' '}
                    {course.enrolled.toLocaleString('en-US')} enrolled students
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
                          <div
                            key={item.id}
                            className={cn(
                              'flex items-center justify-between gap-2 rounded-md border p-2.5 text-xs hover:bg-muted/30',
                              activeLessonId === item.id &&
                                'border-primary/50 bg-primary/5'
                            )}
                          >
                            <label className='flex flex-1 cursor-pointer items-center gap-2.5'>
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
                            </label>
                            <div className='flex shrink-0 items-center gap-2'>
                              <span className='text-muted-foreground tabular-nums'>
                                {item.duration}
                              </span>
                              <Button
                                type='button'
                                size='icon'
                                variant='ghost'
                                className='size-6'
                                aria-label={`Play lesson ${item.title}`}
                                onClick={() => {
                                  setActiveLessonId(item.id)
                                  setPlayerOpen(true)
                                }}
                              >
                                <PlayCircle className='size-3.5' />
                              </Button>
                            </div>
                          </div>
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

      <Dialog open={playerOpen} onOpenChange={setPlayerOpen}>
        <DialogContent className='sm:max-w-lg'>
          {activeLesson && (
            <>
              <DialogHeader>
                <DialogTitle>{activeLesson.title}</DialogTitle>
                <DialogDescription>
                  {activeLesson.module} · {activeLesson.duration} ·{' '}
                  {course.instructor}
                </DialogDescription>
              </DialogHeader>
              <img
                src={createDummyImage({
                  title: activeLesson.title,
                  subtitle: `${activeLesson.module} · ${activeLesson.duration}`,
                  variant: 'course',
                  width: 640,
                  height: 320,
                })}
                alt={`Playing ${activeLesson.title}`}
                className='h-56 w-full rounded-lg border object-cover'
              />
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setPlayerOpen(false)}
                >
                  Close
                </Button>
                <Button
                  type='button'
                  onClick={() => {
                    setLessons((prev) =>
                      prev.map((row) =>
                        row.id === activeLesson.id
                          ? { ...row, done: true }
                          : row
                      )
                    )
                    const currentIdx = lessons.findIndex(
                      (l) => l.id === activeLesson.id
                    )
                    const nextLesson = lessons[currentIdx + 1]
                    if (nextLesson) {
                      setActiveLessonId(nextLesson.id)
                    } else {
                      setPlayerOpen(false)
                    }
                    toast.success(`Completed "${activeLesson.title}".`)
                  }}
                >
                  Mark complete &amp; next
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

export function AcademyCourseDetail({ courseId }: { courseId?: string }) {
  const course =
    ACADEMY_COURSES.find((c) => c.id === courseId) ?? ACADEMY_COURSES[0]
  return <AcademyCourseDetailContent key={course.id} course={course} />
}
