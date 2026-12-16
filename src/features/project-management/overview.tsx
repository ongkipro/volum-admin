import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  type ColumnDef,
  type PaginationState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  BellPlus,
  Check,
  Clock,
  DollarSign,
  Download,
  FolderKanban,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  Users,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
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
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChartCard } from '@/components/dashboard/chart-card'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  INITIAL_PM_PROJECTS,
  INITIAL_PM_REMINDERS,
  PM_ACHIEVEMENT_BY_YEAR,
  PM_EFFICIENCY_MONTHS,
  PM_TEAM_AVATARS,
  PM_TIMEFRAME_SERIES,
  type PmProjectItem,
  type PmStatus,
} from './pm-data'

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
}

const PM_EFFICIENCY_OPACITIES = [0.92, 0.72, 0.52, 0.34, 0.18]

const STATUS_META: Record<
  PmStatus,
  { label: string; tone: 'success' | 'warning' | 'processing' | 'failed' }
> = {
  active: { label: 'Active', tone: 'success' },
  pending: { label: 'Pending', tone: 'warning' },
  completed: { label: 'Completed', tone: 'processing' },
  cancelled: { label: 'Cancelled', tone: 'failed' },
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function ProjectManagementOverview() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(2026, 10, 19),
    to: new Date(2026, 11, 16),
  })
  const [seriesWindow, setSeriesWindow] = useState<'3m' | '30d' | '7d'>('3m')
  const [activeMonthIdx, setActiveMonthIdx] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | PmStatus>('all')
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 6,
  })
  const [reminders, setReminders] = useState(INITIAL_PM_REMINDERS)
  const [showAllReminders, setShowAllReminders] = useState(false)
  const [remOpen, setRemOpen] = useState(false)
  const [remTitle, setRemTitle] = useState('')
  const [remTime, setRemTime] = useState('Tomorrow, 10:00')

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return INITIAL_PM_PROJECTS.filter(
      (p) =>
        (statusFilter === 'all' || p.status === statusFilter) &&
        (!q ||
          p.name.toLowerCase().includes(q) ||
          p.client.toLowerCase().includes(q))
    )
  }, [searchQuery, statusFilter])

  const columns = useMemo<ColumnDef<PmProjectItem>[]>(
    () => [
      {
        accessorKey: 'name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Project Name' />
        ),
        cell: ({ row }) => (
          <Link
            to='/dashboards/project-management/detail'
            search={{ projectId: row.original.id }}
            className='font-medium hover:underline'
          >
            {row.original.name}
          </Link>
        ),
      },
      {
        accessorKey: 'client',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Client Name' />
        ),
        cell: ({ row }) => (
          <div className='flex items-center gap-2'>
            <Avatar className='size-7 shrink-0 border'>
              <AvatarImage src={row.original.clientAvatar} alt='' />
              <AvatarFallback>
                {getInitials(row.original.client)}
              </AvatarFallback>
            </Avatar>
            <span className='truncate'>{row.original.client}</span>
          </div>
        ),
      },
      {
        accessorKey: 'startDate',
        header: 'Start Date',
        cell: ({ row }) => (
          <span className='text-muted-foreground tabular-nums'>
            {row.original.startDate}
          </span>
        ),
      },
      {
        accessorKey: 'due',
        header: 'Deadline',
        cell: ({ row }) => (
          <span className='text-muted-foreground tabular-nums'>
            {row.original.due}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const meta = STATUS_META[row.original.status]
          return <StatusBadge label={meta.label} tone={meta.tone} />
        },
      },
      {
        accessorKey: 'progress',
        header: 'Progress',
        cell: ({ row }) => (
          <div className='flex min-w-28 items-center gap-2'>
            <Progress value={row.original.progress} className='h-1.5 w-16' />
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
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                type='button'
                size='icon'
                variant='ghost'
                className='size-8'
                aria-label={`Actions for ${row.original.name}`}
              >
                <MoreHorizontal className='size-4' aria-hidden='true' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem asChild>
                <Link
                  to='/dashboards/project-management/detail'
                  search={{ projectId: row.original.id }}
                >
                  Open detail
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() =>
                  toast.info(`Shared status snapshot for ${row.original.name}.`)
                }
              >
                Share snapshot
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    []
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: filteredProjects,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const activeEff =
    PM_EFFICIENCY_MONTHS[activeMonthIdx] ?? PM_EFFICIENCY_MONTHS[0]
  const visibleReminders = showAllReminders ? reminders : reminders.slice(0, 4)

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h1 className='text-2xl font-bold tracking-tight'>
            Project Dashboard
          </h1>
          <div className='flex flex-wrap items-center gap-2'>
            <DateRangePicker value={dateRange} onChange={setDateRange} />
            <Button
              type='button'
              size='sm'
              className='h-9 gap-1.5'
              onClick={() => {
                downloadCsv(
                  'volum-projects-summary.csv',
                  ['id', 'name', 'client', 'due', 'status', 'progress'],
                  INITIAL_PM_PROJECTS.map((p) => [
                    p.id,
                    p.name,
                    p.client,
                    p.due,
                    p.status,
                    `${p.progress}%`,
                  ])
                )
                toast.success('Exported project summary (CSV).')
              }}
            >
              <Download className='size-4' aria-hidden='true' />
              Export
            </Button>
          </div>
        </div>

        <Tabs defaultValue='overview' className='space-y-4'>
          <TabsList className='inline-flex h-auto max-w-full flex-wrap justify-start gap-1 rounded-lg bg-muted/60 p-1'>
            <TabsTrigger value='overview' className='h-8 px-3 text-xs'>
              Overview
            </TabsTrigger>
            <TabsTrigger value='reports' className='h-8 px-3 text-xs'>
              Reports
            </TabsTrigger>
            <TabsTrigger value='activities' className='h-8 px-3 text-xs'>
              Activities
            </TabsTrigger>
          </TabsList>

          <TabsContent value='overview' className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
              <KpiCard
                title='Total Revenue'
                value='$45,231.89'
                delta='+20.1% vs last month'
                deltaTone='positive'
                icon={<DollarSign className='size-4' aria-hidden='true' />}
              />
              <KpiCard
                title='Active Projects'
                value='1,423'
                delta='+5.02% vs last month'
                deltaTone='positive'
                icon={<FolderKanban className='size-4' aria-hidden='true' />}
              />
              <KpiCard
                title='New Leads'
                value='3,500'
                delta='-3.58% vs last month'
                deltaTone='negative'
                icon={<Users className='size-4' aria-hidden='true' />}
              />
              <KpiCard
                title='Time Spent'
                value='168h 40m'
                delta='-3.58% vs last month'
                deltaTone='negative'
                icon={<Clock className='size-4' aria-hidden='true' />}
              />
            </div>

            <div className='grid gap-4 xl:grid-cols-12'>
              <div className='min-w-0 xl:col-span-8'>
                <ChartCard
                  title='Projects Overview'
                  description='Tasks completed vs started'
                  caption='Area chart showing completed versus started tasks across the selected timeframe'
                  action={
                    <Tabs
                      value={seriesWindow}
                      onValueChange={(v) =>
                        setSeriesWindow(v as '3m' | '30d' | '7d')
                      }
                    >
                      <TabsList className='h-8'>
                        <TabsTrigger value='3m' className='px-2.5 text-xs'>
                          3 months
                        </TabsTrigger>
                        <TabsTrigger value='30d' className='px-2.5 text-xs'>
                          30 days
                        </TabsTrigger>
                        <TabsTrigger value='7d' className='px-2.5 text-xs'>
                          7 days
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  }
                >
                  <div className='mb-3 flex flex-wrap items-center gap-6'>
                    <div>
                      <div className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                        <span
                          className='size-2 rounded-full bg-foreground'
                          aria-hidden='true'
                        />
                        Completed
                      </div>
                      <div className='text-xl font-bold tabular-nums'>
                        24,295
                      </div>
                    </div>
                    <div>
                      <div className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                        <span
                          className='size-2 rounded-full bg-emerald-500'
                          aria-hidden='true'
                        />
                        Started
                      </div>
                      <div className='text-xl font-bold tabular-nums'>
                        14,246
                      </div>
                    </div>
                  </div>
                  <ResponsiveContainer width='100%' height={220}>
                    <AreaChart data={PM_TIMEFRAME_SERIES[seriesWindow]}>
                      <defs>
                        <linearGradient
                          id='pmCompletedFill'
                          x1='0'
                          y1='0'
                          x2='0'
                          y2='1'
                        >
                          <stop
                            offset='5%'
                            stopColor='var(--foreground)'
                            stopOpacity={0.14}
                          />
                          <stop
                            offset='95%'
                            stopColor='var(--foreground)'
                            stopOpacity={0.01}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        vertical={false}
                        stroke='var(--border)'
                        strokeDasharray='3 3'
                      />
                      <XAxis
                        dataKey='label'
                        interval={0}
                        stroke='var(--muted-foreground)'
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        padding={{ left: 18, right: 18 }}
                      />
                      <YAxis
                        stroke='var(--muted-foreground)'
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Area
                        isAnimationActive={false}
                        type='monotone'
                        dataKey='completed'
                        name='Completed'
                        stroke='var(--foreground)'
                        fill='url(#pmCompletedFill)'
                        strokeWidth={2}
                      />
                      <Area
                        isAnimationActive={false}
                        type='monotone'
                        dataKey='started'
                        name='Started'
                        stroke='#10b981'
                        fillOpacity={0}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              <Card className='min-w-0 shadow-none xl:col-span-4'>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-base font-semibold'>
                    Team
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Professionals across all projects
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-5'>
                  <div className='flex items-end justify-between gap-3'>
                    <div>
                      <div className='text-3xl font-bold tracking-tight tabular-nums'>
                        357
                      </div>
                      <div className='text-xs text-muted-foreground'>
                        professionals
                      </div>
                    </div>
                    <div className='flex flex-col items-end gap-1.5'>
                      <span className='text-xs text-muted-foreground'>
                        Today&apos;s heroes
                      </span>
                      <div className='flex -space-x-2'>
                        {PM_TEAM_AVATARS.map((src, i) => (
                          <Avatar
                            key={src}
                            className='size-7 border-2 border-background'
                          >
                            <AvatarImage src={src} alt='' />
                            <AvatarFallback>T{i + 1}</AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className='divide-y text-xs'>
                    <div className='flex items-center justify-between py-2.5'>
                      <span className='text-muted-foreground'>
                        Avg. client rating
                      </span>
                      <span className='font-semibold tabular-nums'>
                        7.8 / 10
                      </span>
                    </div>
                    <div className='flex items-center justify-between py-2.5'>
                      <span className='text-muted-foreground'>Avg. quotes</span>
                      <span className='font-semibold tabular-nums'>730</span>
                    </div>
                    <div className='flex items-center justify-between py-2.5 pb-0'>
                      <span className='text-muted-foreground'>
                        Avg. sprint earnings
                      </span>
                      <span className='font-semibold tabular-nums'>$2,309</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className='min-w-0 shadow-none'>
              <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3'>
                <div>
                  <CardTitle className='text-base font-semibold'>
                    Reminders
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Your upcoming tasks and meetings
                  </CardDescription>
                </div>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-8 gap-1.5 text-xs'
                  onClick={() => setRemOpen(true)}
                >
                  <BellPlus className='size-3.5' aria-hidden='true' />
                  Set Reminder
                </Button>
              </CardHeader>
              <CardContent className='divide-y'>
                {visibleReminders.map((item) => (
                  <div
                    key={item.id}
                    className='flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0'
                  >
                    <div className='flex min-w-0 items-start gap-2.5'>
                      <span
                        className={cn(
                          'mt-1.5 size-2 shrink-0 rounded-full',
                          item.tone
                        )}
                        aria-hidden='true'
                      />
                      <div className='min-w-0'>
                        <p
                          className={cn(
                            'truncate text-sm font-medium',
                            item.done && 'line-through opacity-60'
                          )}
                        >
                          {item.title}
                        </p>
                        <p className='text-xs text-muted-foreground'>
                          {item.priority} · {item.time} · {item.tag}
                        </p>
                      </div>
                    </div>
                    <Button
                      type='button'
                      size='icon'
                      variant={item.done ? 'default' : 'outline'}
                      className='size-8 shrink-0 rounded-full'
                      aria-label={`Toggle reminder ${item.title}`}
                      onClick={() =>
                        setReminders((prev) =>
                          prev.map((r) =>
                            r.id === item.id ? { ...r, done: !r.done } : r
                          )
                        )
                      }
                    >
                      <Check className='size-3.5' aria-hidden='true' />
                    </Button>
                  </div>
                ))}
                {reminders.length > 4 && (
                  <div className='pt-3'>
                    <Button
                      type='button'
                      size='sm'
                      variant='ghost'
                      className='h-8 text-xs'
                      onClick={() => setShowAllReminders((v) => !v)}
                    >
                      {showAllReminders
                        ? 'Show fewer reminders'
                        : `Show ${reminders.length - 4} more reminder`}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className='grid gap-4 xl:grid-cols-12'>
              <Card className='min-w-0 shadow-none xl:col-span-7'>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-base font-semibold'>
                    Achievement by Year
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Completed portfolio milestones per year
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  {PM_ACHIEVEMENT_BY_YEAR.map((item, idx) => (
                    <div key={item.year} className='space-y-1.5'>
                      <div className='flex items-baseline gap-2'>
                        <span className='text-xl font-bold tabular-nums'>
                          {item.count}
                        </span>
                        <span className='text-xs text-muted-foreground'>
                          projects
                        </span>
                      </div>
                      <div className='relative h-8 w-full overflow-hidden rounded-md bg-muted'>
                        <div
                          className={cn(
                            'flex h-full items-center px-3 text-xs font-medium tabular-nums',
                            idx === 0
                              ? 'bg-muted-foreground/20 text-foreground'
                              : 'bg-foreground/85 text-background'
                          )}
                          style={{ width: `${item.pct}%` }}
                        >
                          {item.year}
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className='min-w-0 shadow-none xl:col-span-5'>
                <CardHeader className='pb-2'>
                  <CardTitle className='text-base font-semibold'>
                    Project Efficiency
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Delivery cadence by month, January to May
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='relative mx-auto h-40 w-full max-w-48'>
                    <ResponsiveContainer width='100%' height='100%'>
                      <PieChart>
                        <Pie
                          data={PM_EFFICIENCY_MONTHS}
                          dataKey='visitors'
                          nameKey='month'
                          innerRadius={46}
                          outerRadius={66}
                          paddingAngle={3}
                          isAnimationActive={false}
                        >
                          {PM_EFFICIENCY_MONTHS.map((m, idx) => (
                            <Cell
                              key={m.month}
                              fill='var(--foreground)'
                              fillOpacity={PM_EFFICIENCY_OPACITIES[idx]}
                            />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={TOOLTIP_STYLE} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center'>
                      <span className='text-xs text-muted-foreground'>
                        {activeEff.month}
                      </span>
                      <span className='text-lg font-bold tabular-nums'>
                        {activeEff.visitors}
                      </span>
                    </div>
                  </div>
                  <div className='divide-y text-xs'>
                    {PM_EFFICIENCY_MONTHS.map((m, idx) => (
                      <button
                        key={m.month}
                        type='button'
                        onClick={() => setActiveMonthIdx(idx)}
                        className={cn(
                          'flex w-full items-center justify-between py-2 text-start transition-colors hover:text-foreground',
                          activeMonthIdx === idx
                            ? 'font-semibold text-foreground'
                            : 'text-muted-foreground'
                        )}
                      >
                        <span className='inline-flex items-center gap-2'>
                          <span
                            className={cn('size-2 rounded-full', m.dot)}
                            aria-hidden='true'
                          />
                          {m.month}
                        </span>
                        <span className='tabular-nums'>
                          <strong className='me-2 text-foreground'>
                            {m.visitors}
                          </strong>
                          {m.pct}
                        </span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className='min-w-0 overflow-hidden py-0 shadow-none'>
              <div className='flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between'>
                <h2 className='text-base font-semibold'>Recent Projects</h2>
                <div className='flex flex-wrap items-center gap-2'>
                  <div className='relative w-52 sm:w-60'>
                    <Search
                      className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                      aria-hidden='true'
                    />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder='Search project, client...'
                      aria-label='Search recent projects'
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
                    <PopoverContent align='end' className='w-52 space-y-2'>
                      <div className='text-xs font-medium text-muted-foreground'>
                        Status
                      </div>
                      <div className='flex flex-wrap gap-1.5'>
                        {(
                          [
                            'all',
                            'active',
                            'pending',
                            'completed',
                            'cancelled',
                          ] as const
                        ).map((s) => (
                          <Button
                            key={s}
                            type='button'
                            size='sm'
                            variant={statusFilter === s ? 'default' : 'outline'}
                            className='h-8 px-2.5 text-xs capitalize'
                            onClick={() => setStatusFilter(s)}
                          >
                            {s}
                          </Button>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {table.getFilteredRowModel().rows.length === 0 ? (
                <div className='border-t p-6'>
                  <DataState
                    variant='filtered-empty'
                    title='No matching projects'
                    description='Reset filters to inspect active delivery workstreams.'
                    actionLabel='Reset filters'
                    onAction={() => {
                      setSearchQuery('')
                      setStatusFilter('all')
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
                              className='first:ps-5 last:pe-5 last:text-end'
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
                              className='first:ps-5 last:pe-5 last:text-end'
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
          </TabsContent>

          <TabsContent value='reports' className='space-y-4'>
            <Card className='shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between'>
                <div>
                  <CardTitle className='text-base font-semibold'>
                    Portfolio Velocity Summary
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Budget consumption across active deliverables
                  </CardDescription>
                </div>
                <Button asChild size='sm' className='h-8 text-xs'>
                  <Link to='/dashboards/project-management/reports'>
                    Full reports view
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className='grid gap-4 sm:grid-cols-3'>
                <div className='rounded-lg border p-3'>
                  <div className='text-xs text-muted-foreground'>
                    Total Allocated Budget
                  </div>
                  <div className='mt-1 text-xl font-bold tabular-nums'>
                    $326,000
                  </div>
                </div>
                <div className='rounded-lg border p-3'>
                  <div className='text-xs text-muted-foreground'>
                    On-Schedule Delivery
                  </div>
                  <div className='mt-1 text-xl font-bold tabular-nums'>
                    91.4%
                  </div>
                </div>
                <div className='rounded-lg border p-3'>
                  <div className='text-xs text-muted-foreground'>
                    Open Client Milestones
                  </div>
                  <div className='mt-1 text-xl font-bold tabular-nums'>
                    14 due
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='activities' className='space-y-4'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Recent Team Activity
                </CardTitle>
              </CardHeader>
              <CardContent className='divide-y text-sm'>
                {INITIAL_PM_PROJECTS.slice(0, 5).map((p) => (
                  <div
                    key={p.id}
                    className='flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0'
                  >
                    <div className='flex min-w-0 items-center gap-3'>
                      <Avatar className='size-8 border'>
                        <AvatarImage src={p.clientAvatar} alt='' />
                        <AvatarFallback>{getInitials(p.client)}</AvatarFallback>
                      </Avatar>
                      <div className='min-w-0'>
                        <p className='truncate font-medium'>
                          {p.lead} updated {p.name}
                        </p>
                        <p className='text-xs text-muted-foreground'>
                          {p.tasksDone}/{p.tasksTotal} tasks complete · Due{' '}
                          {p.due}
                        </p>
                      </div>
                    </div>
                    <StatusBadge
                      label={STATUS_META[p.status].label}
                      tone={STATUS_META[p.status].tone}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </Main>

      <Dialog open={remOpen} onOpenChange={setRemOpen}>
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Set Project Reminder</DialogTitle>
            <DialogDescription>
              Add a scheduled reminder to your active sprint queue.
            </DialogDescription>
          </DialogHeader>
          <form
            className='space-y-3'
            onSubmit={(e) => {
              e.preventDefault()
              if (!remTitle.trim()) return
              setReminders((prev) => [
                {
                  id: `rem-${prev.length + 1}`,
                  title: remTitle.trim(),
                  priority: 'Medium Priority',
                  time: remTime,
                  tag: 'Sprint',
                  tone: 'bg-amber-500',
                  done: false,
                },
                ...prev,
              ])
              setRemTitle('')
              setRemOpen(false)
              toast.success('Reminder scheduled.')
            }}
          >
            <div className='space-y-1.5'>
              <Label htmlFor='pm-rem-title'>Reminder note</Label>
              <Input
                id='pm-rem-title'
                value={remTitle}
                onChange={(e) => setRemTitle(e.target.value)}
                placeholder='Approve design handoff'
                required
              />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='pm-rem-time'>Schedule</Label>
              <Input
                id='pm-rem-time'
                value={remTime}
                onChange={(e) => setRemTime(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setRemOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!remTitle.trim()}>
                Save reminder
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
