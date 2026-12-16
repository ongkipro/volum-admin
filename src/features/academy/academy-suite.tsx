import { useMemo, useState } from 'react'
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
  Bookmark,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  LayoutGrid,
  List,
  Play,
  PlayCircle,
  Search,
  Share2,
  SlidersHorizontal,
  Star,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import {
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
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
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
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  ACADEMY_ACTIVITY_BREAKDOWN,
  ACADEMY_COURSES,
  ACADEMY_LEADERBOARD,
  ACADEMY_LEARNING_PATHS,
  ACADEMY_MONTHLY_PROGRESS,
  type AcademyCourseItem,
  type CourseLessonItem,
  getCourseCover,
} from './academy-data'

const COURSE_CATEGORIES = [
  'Design Systems',
  'Frontend Eng',
  'Analytics',
  'AI Engineering',
] as const

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
}

const COURSE_STATUS_MAP: Record<
  AcademyCourseItem['status'],
  { label: string; tone: 'success' | 'processing' | 'warning' }
> = {
  'in-progress': { label: 'In progress', tone: 'processing' },
  completed: { label: 'Completed', tone: 'success' },
  paused: { label: 'Paused', tone: 'warning' },
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function AcademyOverview() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 11, 1),
    to: new Date(2026, 11, 15),
  })
  const [courseSearch, setCourseSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})

  const filteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase()
    return ACADEMY_COURSES.filter(
      (c) =>
        (categoryFilter === 'all' || c.category === categoryFilter) &&
        (!q ||
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.instructor.toLowerCase().includes(q))
    )
  }, [courseSearch, categoryFilter])

  const courseColumns = useMemo<ColumnDef<AcademyCourseItem>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            aria-label='Select all courses'
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(Boolean(v))}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${row.original.title}`}
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'title',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Course name' />
        ),
        cell: ({ row }) => (
          <div className='flex min-w-0 items-center gap-2.5'>
            <img
              src={getCourseCover(row.original.image)}
              alt=''
              className='size-8 shrink-0 rounded-md border object-cover'
            />
            <Link
              to='/dashboards/academy/course-detail'
              search={{ courseId: row.original.id }}
              className='max-w-36 truncate text-sm font-medium hover:underline'
            >
              {row.original.title}
            </Link>
          </div>
        ),
      },
      {
        accessorKey: 'category',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Category' />
        ),
        cell: ({ row }) => (
          <span className='text-xs text-nowrap text-muted-foreground'>
            {row.original.category}
          </span>
        ),
      },
      {
        accessorKey: 'rating',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Score' />
        ),
        cell: ({ row }) => (
          <span className='inline-flex items-center gap-1 text-xs font-medium tabular-nums'>
            <Star
              className='size-3.5 fill-amber-500 text-amber-500'
              aria-hidden='true'
            />
            {row.original.rating.toFixed(1)}
          </span>
        ),
      },
      {
        accessorKey: 'progress',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Progress' />
        ),
        cell: ({ row }) => (
          <div className='flex min-w-24 items-center gap-2'>
            <Progress value={row.original.progress} className='h-1.5 w-14' />
            <span className='text-xs text-muted-foreground tabular-nums'>
              {row.original.progress}%
            </span>
          </div>
        ),
      },
      {
        id: 'actions',
        header: 'Action',
        cell: ({ row }) => (
          <Button
            asChild
            variant='outline'
            size='sm'
            className='h-8 px-2.5 text-xs'
          >
            <Link
              to='/dashboards/academy/course-detail'
              search={{ courseId: row.original.id }}
            >
              {row.original.progress === 100 ? 'Review' : 'Continue'}
            </Link>
          </Button>
        ),
      },
    ],
    []
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: filteredCourses,
    columns: courseColumns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 5 } },
  })

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h1 className='text-2xl font-bold tracking-tight'>
            Academy/School Dashboard
          </h1>
          <div className='flex flex-wrap items-center gap-2'>
            <DateRangePicker value={range} onChange={setRange} />
            <Button asChild size='sm' className='h-9'>
              <Link to='/dashboards/academy/courses'>All courses</Link>
            </Button>
          </div>
        </div>

        <div className='grid gap-4 xl:grid-cols-12'>
          <Card className='min-w-0 shadow-none xl:col-span-6'>
            <CardContent className='flex flex-col justify-between gap-4 pt-6'>
              <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-start'>
                <div className='space-y-3'>
                  <div>
                    <h2 className='text-xl font-bold tracking-tight'>
                      Welcome back, Toby
                    </h2>
                    <p className='mt-0.5 text-xs text-muted-foreground'>
                      Pick up active engineering &amp; systems courses where you
                      left off.
                    </p>
                  </div>
                  <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
                    <div>
                      <div className='flex items-center gap-1 text-xs text-muted-foreground'>
                        <BookOpen className='size-3.5' aria-hidden='true' />
                        in progress
                      </div>
                      <div className='mt-0.5 text-lg font-bold tabular-nums'>
                        12
                      </div>
                    </div>
                    <div>
                      <div className='flex items-center gap-1 text-xs text-muted-foreground'>
                        <Clock className='size-3.5' aria-hidden='true' />
                        this month
                      </div>
                      <div className='mt-0.5 text-lg font-bold tabular-nums'>
                        48h
                      </div>
                    </div>
                    <div>
                      <div className='flex items-center gap-1 text-xs text-muted-foreground'>
                        <Award className='size-3.5' aria-hidden='true' />
                        certificates
                      </div>
                      <div className='mt-0.5 text-lg font-bold tabular-nums'>
                        3
                      </div>
                    </div>
                    <div>
                      <div className='flex items-center gap-1 text-xs text-muted-foreground'>
                        <Flame className='size-3.5' aria-hidden='true' />
                        day streak
                      </div>
                      <div className='mt-0.5 text-lg font-bold tabular-nums'>
                        5
                      </div>
                    </div>
                  </div>
                </div>
                <img
                  src='/images/academy/design-systems.jpg'
                  alt='Active learning track'
                  className='hidden h-24 w-32 shrink-0 rounded-lg border object-cover sm:block'
                />
              </div>

              <div className='space-y-2.5'>
                {ACADEMY_COURSES.slice(0, 2).map((course) => (
                  <div
                    key={course.id}
                    className='flex items-center justify-between gap-3 rounded-lg border bg-muted/20 p-2.5'
                  >
                    <div className='flex min-w-0 flex-1 items-center gap-3'>
                      <img
                        src={getCourseCover(course.image)}
                        alt=''
                        className='size-9 shrink-0 rounded-md border object-cover'
                      />
                      <div className='min-w-0 flex-1 space-y-1'>
                        <div className='flex items-center justify-between gap-2 text-xs'>
                          <span className='truncate font-semibold'>
                            {course.title}
                          </span>
                          <span className='shrink-0 text-muted-foreground tabular-nums'>
                            {course.progress}%
                          </span>
                        </div>
                        <Progress value={course.progress} className='h-1.5' />
                      </div>
                    </div>
                    <Button
                      asChild
                      size='sm'
                      variant='outline'
                      className='h-8 shrink-0 gap-1 text-xs'
                    >
                      <Link
                        to='/dashboards/academy/course-detail'
                        search={{ courseId: course.id }}
                      >
                        Resume
                        <ChevronRight className='size-3.5' aria-hidden='true' />
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none xl:col-span-3'>
            <CardHeader className='pb-3'>
              <CardTitle className='text-base font-semibold'>
                Learning Path
              </CardTitle>
              <CardDescription className='text-xs'>
                4 active paths
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              {ACADEMY_LEARNING_PATHS.map((track) => (
                <div key={track.id} className='space-y-1.5 text-xs'>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='truncate font-medium'>{track.title}</span>
                    <span className='shrink-0 text-muted-foreground tabular-nums'>
                      {track.modules} · {track.progress}%
                    </span>
                  </div>
                  <Progress value={track.progress} className='h-1.5' />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none xl:col-span-3'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-3'>
              <div className='space-y-0.5'>
                <CardTitle className='text-base font-semibold'>
                  Leaderboard
                </CardTitle>
                <CardDescription className='text-xs'>
                  Top students this month
                </CardDescription>
              </div>
              <Button
                asChild
                size='sm'
                variant='outline'
                className='h-8 gap-1 text-xs'
              >
                <Link to='/dashboards/academy/courses'>
                  View all
                  <ChevronRight className='size-3.5' aria-hidden='true' />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className='space-y-3'>
              {ACADEMY_LEADERBOARD.map((entry, idx) => (
                <div
                  key={entry.id}
                  className='flex items-center justify-between gap-2 text-xs'
                >
                  <div className='flex min-w-0 items-center gap-2.5'>
                    <span
                      className={cn(
                        'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                        idx < 3
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {idx + 1}
                    </span>
                    <Avatar className='size-7 shrink-0 border'>
                      <AvatarImage src={entry.avatar} alt='' />
                      <AvatarFallback>{getInitials(entry.name)}</AvatarFallback>
                    </Avatar>
                    <span className='truncate font-medium'>{entry.name}</span>
                  </div>
                  <span className='shrink-0 font-semibold tabular-nums'>
                    {entry.points}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 md:grid-cols-3'>
          <Card className='min-w-0 shadow-none'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0'>
              <div className='space-y-0.5'>
                <CardTitle className='text-base font-semibold'>
                  Student Success Rate
                </CardTitle>
                <CardDescription className='text-xs'>
                  Overall pass rate this term
                </CardDescription>
              </div>
              <Button
                asChild
                size='sm'
                variant='outline'
                className='h-8 gap-1 text-xs'
              >
                <Link to='/dashboards/academy/courses'>
                  Details
                  <ChevronRight className='size-3.5' aria-hidden='true' />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <div className='flex items-baseline gap-2'>
                  <span className='text-2xl font-bold tabular-nums'>88%</span>
                  <span className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                    +3% vs last term
                  </span>
                </div>
                <Progress value={88} className='h-1.5' />
              </div>
              <div className='divide-y text-xs'>
                <div className='flex justify-between py-2'>
                  <span className='text-muted-foreground'>Total students</span>
                  <span className='font-semibold tabular-nums'>1,500</span>
                </div>
                <div className='flex justify-between py-2'>
                  <span className='text-muted-foreground'>
                    Passing students
                  </span>
                  <span className='font-semibold tabular-nums'>
                    <span className='me-2 font-normal text-muted-foreground'>
                      88.0%
                    </span>
                    1,320
                  </span>
                </div>
                <div className='flex justify-between py-2'>
                  <span className='text-muted-foreground'>Needs support</span>
                  <span className='font-semibold tabular-nums'>
                    <span className='me-2 font-normal text-muted-foreground'>
                      12.0%
                    </span>
                    180
                  </span>
                </div>
                <div className='flex justify-between py-2'>
                  <span className='text-muted-foreground'>Average score</span>
                  <span className='font-semibold tabular-nums'>78/100</span>
                </div>
                <div className='flex justify-between py-2 pb-0'>
                  <span className='text-muted-foreground'>Previous term</span>
                  <span className='font-semibold tabular-nums'>85%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Progress Statistics
              </CardTitle>
              <CardDescription className='text-xs'>
                Course status across all students
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <div className='text-2xl font-bold tabular-nums'>72.5%</div>
                <p className='text-xs text-muted-foreground'>
                  Average completion across all courses
                </p>
                <div className='flex h-2 w-full gap-1 overflow-hidden rounded-full'>
                  <span
                    className='rounded-full bg-foreground'
                    style={{ width: '30%' }}
                  />
                  <span
                    className='rounded-full bg-foreground/45'
                    style={{ width: '50%' }}
                  />
                  <span
                    className='rounded-full bg-muted'
                    style={{ width: '20%' }}
                  />
                </div>
              </div>
              <div className='space-y-3 text-xs'>
                {[
                  { label: 'Completed', sub: '18 courses', pct: 30 },
                  { label: 'In progress', sub: '30 courses', pct: 50 },
                  { label: 'Not started', sub: '12 courses', pct: 20 },
                ].map((item, index) => (
                  <div key={item.label} className='space-y-1'>
                    <div className='flex items-center justify-between'>
                      <span className='inline-flex items-center gap-2 font-medium'>
                        <span
                          className={cn(
                            'size-2 rounded-full',
                            index === 0
                              ? 'bg-foreground'
                              : index === 1
                                ? 'bg-foreground/45'
                                : 'bg-muted-foreground/30'
                          )}
                          aria-hidden='true'
                        />
                        {item.label}
                      </span>
                      <span className='text-muted-foreground tabular-nums'>
                        {item.sub} ·{' '}
                        <strong className='text-foreground'>{item.pct}%</strong>
                      </span>
                    </div>
                    <Progress value={item.pct} className='h-1.5' />
                  </div>
                ))}
              </div>
              <p className='border-t pt-3 text-xs text-muted-foreground'>
                60 courses in total
              </p>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Most Activity
              </CardTitle>
              <CardDescription className='text-xs'>
                Time spent by activity type
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='relative mx-auto h-40 w-full max-w-52'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={ACADEMY_ACTIVITY_BREAKDOWN}
                      dataKey='value'
                      nameKey='name'
                      innerRadius={48}
                      outerRadius={68}
                      paddingAngle={3}
                      isAnimationActive={false}
                    >
                      {ACADEMY_ACTIVITY_BREAKDOWN.map((seg) => (
                        <Cell key={seg.name} fill={seg.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
                <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center'>
                  <span className='text-lg font-bold tabular-nums'>124h</span>
                  <span className='text-xs text-muted-foreground'>
                    this month
                  </span>
                </div>
              </div>
              <div className='space-y-2 border-t pt-3 text-xs'>
                {ACADEMY_ACTIVITY_BREAKDOWN.map((seg) => (
                  <div
                    key={seg.name}
                    className='flex items-center justify-between'
                  >
                    <span className='inline-flex items-center gap-2'>
                      <span
                        className='size-2 rounded-full'
                        style={{ backgroundColor: seg.color }}
                        aria-hidden='true'
                      />
                      {seg.name}
                    </span>
                    <span className='font-semibold tabular-nums'>
                      {seg.value.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 xl:grid-cols-12'>
          <Card className='min-w-0 shadow-none xl:col-span-4'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Course Progress by Month
              </CardTitle>
              <CardDescription className='text-xs'>
                Average completion, last 6 months
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='flex items-baseline gap-2'>
                <span className='text-2xl font-bold tabular-nums'>72.5%</span>
                <span className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                  +2.5% vs last month
                </span>
              </div>
              <ResponsiveContainer width='100%' height={210}>
                <BarChart data={ACADEMY_MONTHLY_PROGRESS}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='month'
                    interval={0}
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
                    unit='%'
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    isAnimationActive={false}
                    dataKey='completed'
                    name='Completed %'
                    fill='var(--foreground)'
                    radius={[4, 4, 0, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className='min-w-0 overflow-hidden py-0 shadow-none xl:col-span-8'>
            <div className='flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between'>
              <div>
                <h2 className='text-base font-semibold'>Popular Courses</h2>
                <p className='text-xs text-muted-foreground'>
                  {filteredCourses.length} courses available
                </p>
              </div>
              <div className='flex flex-wrap items-center gap-2'>
                <div className='relative w-48 sm:w-52'>
                  <Search
                    className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <Input
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    placeholder='Search courses...'
                    aria-label='Search enrolled cohorts'
                    className='h-9 ps-8 text-sm'
                  />
                </div>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      className='h-9 gap-1.5'
                    >
                      <SlidersHorizontal
                        className='size-4'
                        aria-hidden='true'
                      />
                      Filters
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align='end' className='w-56 space-y-2.5'>
                    <div className='text-xs font-medium text-muted-foreground'>
                      Category
                    </div>
                    <div className='flex flex-wrap gap-1.5'>
                      <Button
                        type='button'
                        size='sm'
                        variant={
                          categoryFilter === 'all' ? 'default' : 'outline'
                        }
                        className='h-8 px-2.5 text-xs'
                        onClick={() => setCategoryFilter('all')}
                      >
                        All
                      </Button>
                      {COURSE_CATEGORIES.map((cat) => (
                        <Button
                          key={cat}
                          type='button'
                          size='sm'
                          variant={
                            categoryFilter === cat ? 'default' : 'outline'
                          }
                          className='h-8 px-2.5 text-xs'
                          onClick={() => setCategoryFilter(cat)}
                        >
                          {cat}
                        </Button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {filteredCourses.length === 0 ? (
              <div className='border-t p-6'>
                <DataState
                  variant='filtered-empty'
                  title='No matching courses'
                  description='Reset filters to inspect enrolled curriculum courses.'
                  actionLabel='Reset filters'
                  onAction={() => {
                    setCourseSearch('')
                    setCategoryFilter('all')
                  }}
                />
              </div>
            ) : (
              <div className='overflow-x-auto border-t'>
                <Table>
                  <TableHeader className='bg-muted/30'>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <TableHead
                            key={header.id}
                            className={cn(
                              'px-2',
                              header.id === 'select' && 'w-10 ps-4',
                              header.id === 'actions' && 'pe-4 text-end'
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
                      <TableRow key={row.original.id}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            className={cn(
                              'px-2',
                              cell.column.id === 'select' && 'ps-4',
                              cell.column.id === 'actions' && 'pe-4 text-end'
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

            <div className='border-t px-5 py-3'>
              <DataTablePagination table={table} />
            </div>
          </Card>
        </div>
      </Main>
    </>
  )
}

export function AcademyCourses() {
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')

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

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h1 className='text-2xl font-bold tracking-tight'>My Courses</h1>
          <div className='flex flex-wrap items-center gap-2'>
            <div className='relative w-full sm:w-52'>
              <Search
                className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                aria-hidden='true'
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search courses...'
                aria-label='Search courses'
                className='h-9 ps-8'
              />
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger aria-label='Filter category' className='h-9 w-40'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All Categories</SelectItem>
                {COURSE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className='flex items-center gap-1'>
              <Button
                type='button'
                size='icon'
                variant={view === 'list' ? 'default' : 'outline'}
                aria-label='Course list view'
                className='size-9'
                onClick={() => setView('list')}
              >
                <List className='size-4' aria-hidden='true' />
              </Button>
              <Button
                type='button'
                size='icon'
                variant={view === 'grid' ? 'default' : 'outline'}
                aria-label='Course grid view'
                className='size-9'
                onClick={() => setView('grid')}
              >
                <LayoutGrid className='size-4' aria-hidden='true' />
              </Button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <DataState
            variant='filtered-empty'
            title='No matching courses'
            description='Clear filters to view all curriculum courses.'
            actionLabel='Reset filters'
            onAction={() => {
              setQuery('')
              setCategory('all')
            }}
          />
        ) : view === 'grid' ? (
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {filtered.map((course) => {
              const status = COURSE_STATUS_MAP[course.status]
              return (
                <Card
                  key={course.id}
                  className='flex flex-col justify-between gap-0 overflow-hidden py-0 shadow-none'
                >
                  <div className='aspect-[16/9] w-full overflow-hidden border-b bg-muted'>
                    <img
                      src={getCourseCover(course.image)}
                      alt={course.title}
                      className='size-full object-cover'
                    />
                  </div>
                  <CardContent className='flex flex-1 flex-col justify-between gap-4 p-4'>
                    <div className='space-y-2.5'>
                      <div className='flex items-center justify-between gap-2'>
                        <span className='text-xs font-medium text-muted-foreground'>
                          {course.category}
                        </span>
                        <StatusBadge label={status.label} tone={status.tone} />
                      </div>
                      <Link
                        to='/dashboards/academy/course-detail'
                        search={{ courseId: course.id }}
                        className='block text-base leading-snug font-semibold hover:underline'
                      >
                        {course.title}
                      </Link>
                      <p className='line-clamp-2 text-xs text-muted-foreground'>
                        {course.summary}
                      </p>
                    </div>

                    <div className='space-y-3'>
                      <div className='space-y-1.5 text-xs'>
                        <div className='flex items-center justify-between'>
                          <span className='text-muted-foreground'>
                            Progress
                          </span>
                          <span className='font-semibold tabular-nums'>
                            {course.progress}%
                          </span>
                        </div>
                        <Progress value={course.progress} className='h-1.5' />
                      </div>

                      <div className='flex items-center justify-between gap-2 border-t pt-3'>
                        <div className='flex min-w-0 items-center gap-2'>
                          <Avatar className='size-7 shrink-0 border'>
                            <AvatarImage src={course.instructorAvatar} alt='' />
                            <AvatarFallback>
                              {getInitials(course.instructor)}
                            </AvatarFallback>
                          </Avatar>
                          <div className='min-w-0'>
                            <div className='truncate text-xs font-semibold'>
                              {course.instructor}
                            </div>
                            <div className='text-xs text-muted-foreground'>
                              Instructor
                            </div>
                          </div>
                        </div>
                        <Button
                          asChild
                          size='sm'
                          variant={
                            course.status === 'completed'
                              ? 'outline'
                              : 'default'
                          }
                          className='h-8 shrink-0 px-3 text-xs'
                        >
                          <Link
                            to='/dashboards/academy/course-detail'
                            search={{ courseId: course.id }}
                          >
                            {course.status === 'completed'
                              ? 'Review'
                              : course.status === 'paused'
                                ? 'Resume'
                                : 'Continue'}
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <div className='space-y-3'>
            {filtered.map((course) => {
              const status = COURSE_STATUS_MAP[course.status]
              return (
                <Card
                  key={course.id}
                  className='flex flex-col overflow-hidden shadow-none sm:flex-row'
                >
                  <img
                    src={getCourseCover(course.image)}
                    alt={course.title}
                    className='h-36 w-full shrink-0 border-b object-cover sm:h-auto sm:w-52 sm:border-e sm:border-b-0'
                  />
                  <div className='flex flex-1 flex-col justify-between gap-3 p-4'>
                    <div className='flex flex-wrap items-start justify-between gap-2'>
                      <div>
                        <span className='text-xs font-medium text-muted-foreground'>
                          {course.category} · {course.duration}
                        </span>
                        <h3 className='mt-0.5 text-base font-semibold'>
                          {course.title}
                        </h3>
                      </div>
                      <StatusBadge label={status.label} tone={status.tone} />
                    </div>
                    <p className='text-xs text-muted-foreground'>
                      {course.summary}
                    </p>
                    <div className='flex flex-wrap items-center justify-between gap-3 pt-1'>
                      <div className='flex min-w-44 flex-1 items-center gap-2 text-xs'>
                        <Progress
                          value={course.progress}
                          className='h-1.5 max-w-44'
                        />
                        <span className='font-medium tabular-nums'>
                          {course.progress}%
                        </span>
                      </div>
                      <Button asChild size='sm' className='h-8 text-xs'>
                        <Link
                          to='/dashboards/academy/course-detail'
                          search={{ courseId: course.id }}
                        >
                          Open course
                        </Link>
                      </Button>
                    </div>
                  </div>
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
      id: `${course.id}-1`,
      module: '1. Foundations',
      title: `Introduction to ${course.title}`,
      duration: '15m',
      done: true,
    },
    {
      id: `${course.id}-2`,
      module: '1. Foundations',
      title: 'Core mental model & repository setup',
      duration: '22m',
      done: true,
    },
    {
      id: `${course.id}-3`,
      module: '2. Implementation Lab',
      title: 'Production workflow patterns',
      duration: '34m',
      done: false,
    },
    {
      id: `${course.id}-4`,
      module: '2. Implementation Lab',
      title: 'Testing & validation checklist',
      duration: '26m',
      done: false,
    },
    {
      id: `${course.id}-5`,
      module: '3. Capstone',
      title: 'Deployment readiness walkthrough',
      duration: '20m',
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
  const [bookmarked, setBookmarked] = useState(false)

  const completed = lessons.filter((l) => l.done).length
  const pct = Math.round((completed / lessons.length) * 100)
  const activeLesson =
    lessons.find((l) => l.id === activeLessonId) ?? lessons[0]

  const toggleLessonDone = (id: string) => {
    setLessons((prev) =>
      prev.map((row) => (row.id === id ? { ...row, done: !row.done } : row))
    )
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>
              {course.title}
            </h1>
            <p className='text-xs text-muted-foreground'>
              {course.category} · {course.duration} ·{' '}
              {course.enrolled.toLocaleString('en-US')} learners
            </p>
          </div>
          <Button
            type='button'
            className='h-9 gap-1.5'
            onClick={() => setPlayerOpen(true)}
          >
            <PlayCircle className='size-4' aria-hidden='true' />
            Resume lesson
          </Button>
        </div>

        <div className='grid gap-5 lg:grid-cols-12'>
          <div className='min-w-0 space-y-4 lg:col-span-8'>
            <Card className='overflow-hidden py-0 shadow-none'>
              <div className='relative aspect-[16/9] w-full bg-muted'>
                <img
                  src={getCourseCover(course.image)}
                  alt='Course video stage preview'
                  className='size-full object-cover'
                />
                <div className='absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-black/65 px-4 py-2.5 text-white'>
                  <div className='flex items-center gap-3'>
                    <Button
                      type='button'
                      size='sm'
                      variant='secondary'
                      className='h-8 gap-1.5 text-xs'
                      onClick={() => setPlayerOpen(true)}
                    >
                      <Play className='size-3.5' aria-hidden='true' />
                      Preview video
                    </Button>
                    <span className='text-xs tabular-nums'>
                      {activeLesson?.title} · {activeLesson?.duration}
                    </span>
                  </div>
                  <span className='text-xs tabular-nums opacity-80'>
                    {course.duration}
                  </span>
                </div>
              </div>
            </Card>

            <Card className='shadow-none'>
              <CardContent className='flex items-center justify-between gap-3 pt-5'>
                <div className='flex min-w-0 items-center gap-3'>
                  <Avatar className='size-10 shrink-0 border'>
                    <AvatarImage src={course.instructorAvatar} alt='' />
                    <AvatarFallback>
                      {getInitials(course.instructor)}
                    </AvatarFallback>
                  </Avatar>
                  <div className='min-w-0'>
                    <div className='truncate text-sm font-semibold'>
                      {course.instructor}
                    </div>
                    <div className='truncate text-xs text-muted-foreground'>
                      Mentor · {course.instructorRole}
                    </div>
                  </div>
                </div>
                <div className='flex items-center gap-2'>
                  <Button
                    type='button'
                    size='icon'
                    variant='outline'
                    className='size-8'
                    aria-label='Share course'
                    onClick={() => toast.success('Copied course link (demo).')}
                  >
                    <Share2 className='size-4' aria-hidden='true' />
                  </Button>
                  <Button
                    type='button'
                    size='icon'
                    variant={bookmarked ? 'default' : 'outline'}
                    className='size-8'
                    aria-label='Bookmark course'
                    onClick={() => setBookmarked((v) => !v)}
                  >
                    <Bookmark className='size-4' aria-hidden='true' />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  About this course
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4 text-sm text-muted-foreground'>
                <p>
                  {course.summary}
                  {showMoreAbout &&
                    ' Includes downloadable Figma token specifications, accessible TanStack Table recipes, and CI Chromium regression playbooks.'}
                </p>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='h-8 text-xs'
                  onClick={() => setShowMoreAbout((v) => !v)}
                >
                  {showMoreAbout ? 'Show less' : 'Show more'}
                </Button>

                <div className='space-y-2 border-t pt-4'>
                  <h2 className='text-sm font-semibold text-foreground'>
                    Who this course is for
                  </h2>
                  <ul className='list-disc space-y-1.5 ps-5 text-xs'>
                    {course.whoThisIsFor.map((target) => (
                      <li key={target}>{target}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className='min-w-0 space-y-4 lg:col-span-4'>
            <Card className='shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-base font-semibold'>
                  Completion Progress ({pct}%)
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3 text-xs'>
                <p className='text-muted-foreground'>
                  {pct >= 50
                    ? 'Great job! You are past the halfway mark. Keep going to earn your certificate.'
                    : 'Complete lessons below to advance toward your completion certificate.'}
                </p>
                <Progress value={pct} className='h-2' />
                <div className='flex justify-between text-xs text-muted-foreground tabular-nums'>
                  <span>0%</span>
                  <span>25%</span>
                  <span>50%</span>
                  <span>75%</span>
                  <span>100%</span>
                </div>
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
                <CardTitle className='text-base font-semibold'>
                  Course modules
                </CardTitle>
                <span className='text-xs text-muted-foreground tabular-nums'>
                  {completed} of {lessons.length} completed
                </span>
              </CardHeader>
              <CardContent className='divide-y'>
                {lessons.map((item, idx) => (
                  <div
                    key={item.id}
                    className={cn(
                      'flex items-center justify-between gap-2.5 py-3 first:pt-0 last:pb-0',
                      activeLessonId === item.id && 'font-medium'
                    )}
                  >
                    <label
                      htmlFor={`lesson-${item.id}`}
                      className='flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-xs'
                    >
                      <Checkbox
                        id={`lesson-${item.id}`}
                        checked={item.done}
                        onCheckedChange={() => toggleLessonDone(item.id)}
                        className='sr-only'
                      />
                      <span
                        aria-hidden='true'
                        className={cn(
                          'flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                          item.done
                            ? 'border-foreground bg-foreground text-background'
                            : 'border-border text-muted-foreground'
                        )}
                      >
                        {item.done ? (
                          <Check className='size-3.5' />
                        ) : (
                          <span>{idx + 1}</span>
                        )}
                      </span>
                      <div className='min-w-0'>
                        <div className='truncate text-sm font-medium'>
                          {item.title}
                        </div>
                        <div className='text-xs text-muted-foreground tabular-nums'>
                          {item.module} · {item.duration}
                        </div>
                      </div>
                    </label>
                    <Button
                      type='button'
                      size='icon'
                      variant='ghost'
                      className='size-8 shrink-0'
                      aria-label={`Play lesson ${item.title}`}
                      onClick={() => {
                        setActiveLessonId(item.id)
                        setPlayerOpen(true)
                      }}
                    >
                      <PlayCircle className='size-4' aria-hidden='true' />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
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
                src={getCourseCover(course.image)}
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
                  className='gap-1.5'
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
                  <CheckCircle2 className='size-4' aria-hidden='true' />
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
