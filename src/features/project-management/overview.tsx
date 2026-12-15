import { useMemo, useState } from 'react'
import { endOfDay, parseISO, startOfDay } from 'date-fns'
import { Link } from '@tanstack/react-router'
import {
  type ColumnDef,
  type PaginationState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  BellPlus,
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  FolderKanban,
  MoreHorizontal,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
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
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableColumnHeader,
  DataTablePagination,
  DataTableToolbar,
} from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  INITIAL_PM_PROJECTS,
  PM_ACHIEVEMENT_BY_YEAR,
  PM_EFFICIENCY_PIE,
  PM_OVERVIEW_SERIES,
  PM_REPORTS_BUDGET,
  PM_TEAM,
  PM_TIMEFRAME_SERIES,
} from './pm-data'

type PmProject = (typeof INITIAL_PM_PROJECTS)[number]

const REVENUE_SPARK_DATA = [
  { p: 'W1', v: 24 },
  { p: 'W2', v: 28 },
  { p: 'W3', v: 26 },
  { p: 'W4', v: 34 },
  { p: 'W5', v: 39 },
  { p: 'W6', v: 46 },
]

const LEADS_SPARK_DATA = [
  { p: 'W1', v: 58 },
  { p: 'W2', v: 74 },
  { p: 'W3', v: 69 },
  { p: 'W4', v: 92 },
  { p: 'W5', v: 88 },
  { p: 'W6', v: 101 },
]

export function ProjectManagementOverview() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const [seriesWindow, setSeriesWindow] = useState<'3m' | '30d' | '7d'>('3m')
  const [selectedAchIdx, setSelectedAchIdx] = useState(4)
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  })

  const [reminders, setReminders] = useState([
    {
      id: 'rem-1',
      title: 'Sign off Checkout V3 QA checklist',
      time: 'Today 16:00',
    },
    {
      id: 'rem-2',
      title: 'Sync warehouse webhooks with Northstar',
      time: 'Tomorrow 10:00',
    },
  ])
  const [remOpen, setRemOpen] = useState(false)
  const [remTitle, setRemTitle] = useState('')
  const [remTime, setRemTime] = useState('Friday 11:00')

  const visibleProjects = useMemo(() => {
    if (!dateRange?.from) return INITIAL_PM_PROJECTS
    const min = startOfDay(dateRange.from)
    const max = endOfDay(dateRange.to ?? dateRange.from)
    return INITIAL_PM_PROJECTS.filter((proj) => {
      const d = parseISO(proj.due)
      return d >= min && d <= max
    })
  }, [dateRange])

  const columns = useMemo<ColumnDef<PmProject>[]>(
    () => [
      {
        accessorKey: 'name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Project' />
        ),
        cell: ({ row }) => (
          <div>
            <Link
              to='/dashboards/project-management/detail'
              search={{ projectId: row.original.id }}
              className='font-medium hover:underline'
            >
              {row.original.name}
            </Link>
            <div className='text-xs text-muted-foreground'>
              {row.original.client} · {row.original.lead}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.status}
            tone={row.original.status === 'on-track' ? 'success' : 'warning'}
          />
        ),
        filterFn: (row, id, value: string[]) =>
          !value?.length || value.includes(row.getValue(id)),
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
        accessorKey: 'due',
        header: 'Deadline',
        cell: ({ row }) => (
          <span className='text-xs text-muted-foreground tabular-nums'>
            {row.original.due}
          </span>
        ),
      },
      {
        id: 'actions',
        cell: ({ row }) => (
          <div className='text-end'>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  aria-label={`Open menu for ${row.original.name}`}
                  className='size-7'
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
                    Open workspace
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() =>
                    toast.info(`Sent status ping for ${row.original.name}.`)
                  }
                >
                  Request update
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    []
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: visibleProjects,
    columns,
    state: { sorting, globalFilter, pagination },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    globalFilterFn: (row, _id, filterValue) => {
      const q = String(filterValue).toLowerCase()
      return (
        row.original.name.toLowerCase().includes(q) ||
        row.original.client.toLowerCase().includes(q) ||
        row.original.lead.toLowerCase().includes(q)
      )
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  const completedSixMonths = PM_OVERVIEW_SERIES.reduce(
    (sum, s) => sum + s.completed,
    0
  )
  const activeAch = PM_ACHIEVEMENT_BY_YEAR[selectedAchIdx]

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <PageHeader
          title='Project Management'
          description='Portfolio progress, sprint velocity, team allocation, and milestone deadlines.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <DateRangePicker
                value={dateRange}
                onChange={(next) => {
                  setDateRange(next)
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
              />
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-9 gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-pm-portfolio-demo.csv',
                    ['id', 'name', 'client', 'lead', 'progress', 'status'],
                    visibleProjects.map((p) => [
                      p.id,
                      p.name,
                      p.client,
                      p.lead,
                      p.progress,
                      p.status,
                    ])
                  )
                  toast.success('Exported project portfolio (CSV).')
                }}
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
              <Button asChild size='sm' variant='outline'>
                <Link to='/dashboards/project-management/projects'>
                  All projects
                </Link>
              </Button>
              <Button asChild size='sm'>
                <Link to='/dashboards/project-management/reports'>Reports</Link>
              </Button>
            </div>
          }
        />

        <Tabs defaultValue='overview' className='space-y-4'>
          <TabsList>
            <TabsTrigger value='overview'>Overview</TabsTrigger>
            <TabsTrigger value='reports'>Reports</TabsTrigger>
            <TabsTrigger value='activities'>Activities</TabsTrigger>
          </TabsList>

          <TabsContent value='overview' className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
              <Card className='gap-2 shadow-none'>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-0'>
                  <CardTitle className='text-sm font-medium text-muted-foreground'>
                    Total Revenue
                  </CardTitle>
                  <DollarSign
                    className='size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                </CardHeader>
                <CardContent className='flex items-end justify-between gap-2'>
                  <div>
                    <div className='text-2xl font-bold tracking-tight tabular-nums'>
                      $184,250
                    </div>
                    <p className='text-xs text-emerald-600 dark:text-emerald-400'>
                      +20.1% from last month
                    </p>
                  </div>
                  <div className='h-12 w-28 shrink-0'>
                    <ResponsiveContainer width='100%' height={48}>
                      <AreaChart data={REVENUE_SPARK_DATA}>
                        <Area
                          isAnimationActive={false}
                          type='monotone'
                          dataKey='v'
                          stroke='var(--chart-1)'
                          fill='var(--chart-1)'
                          fillOpacity={0.2}
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className='gap-2 shadow-none'>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-0'>
                  <CardTitle className='text-sm font-medium text-muted-foreground'>
                    New Leads
                  </CardTitle>
                  <UserPlus
                    className='size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                </CardHeader>
                <CardContent className='flex items-end justify-between gap-2'>
                  <div>
                    <div className='text-2xl font-bold tracking-tight tabular-nums'>
                      482
                    </div>
                    <p className='text-xs text-emerald-600 dark:text-emerald-400'>
                      +14.8% client inquiries
                    </p>
                  </div>
                  <div className='h-12 w-28 shrink-0'>
                    <ResponsiveContainer width='100%' height={48}>
                      <BarChart data={LEADS_SPARK_DATA}>
                        <Bar
                          isAnimationActive={false}
                          dataKey='v'
                          fill='var(--chart-2)'
                          radius={[3, 3, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <KpiCard
                title='Active Projects'
                value={String(visibleProjects.length)}
                delta='3 launching this month'
                deltaTone='positive'
                icon={<FolderKanban className='size-4' />}
              />
              <KpiCard
                title='Deliverables Closed'
                value={String(completedSixMonths)}
                delta='+18% sprint throughput'
                deltaTone='positive'
                icon={<CheckCircle2 className='size-4' />}
              />
              <KpiCard
                title='Logged Hours'
                value='1,420h'
                delta='89% billable ratio'
                deltaTone='neutral'
                icon={<Clock className='size-4' />}
              />
              <KpiCard
                title='Assigned Engineers'
                value='28'
                delta='4 cross-functional squads'
                deltaTone='neutral'
                icon={<Users className='size-4' />}
              />
            </div>

            <div className='grid gap-4 lg:grid-cols-12'>
              <div className='min-w-0 lg:col-span-5'>
                <ChartCard
                  title='Projects Overview'
                  description='Active vs completed workstreams'
                  caption='Area chart comparing active and completed projects'
                  action={
                    <Tabs
                      value={seriesWindow}
                      onValueChange={(v) =>
                        setSeriesWindow(v as '3m' | '30d' | '7d')
                      }
                    >
                      <TabsList className='h-8'>
                        <TabsTrigger value='3m' className='h-7 px-2 text-xs'>
                          3 months
                        </TabsTrigger>
                        <TabsTrigger value='30d' className='h-7 px-2 text-xs'>
                          30 days
                        </TabsTrigger>
                        <TabsTrigger value='7d' className='h-7 px-2 text-xs'>
                          7 days
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  }
                >
                  <ResponsiveContainer width='100%' height={240}>
                    <AreaChart data={PM_TIMEFRAME_SERIES[seriesWindow]}>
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
                        dataKey='completed'
                        name='Completed'
                        stroke='var(--chart-1)'
                        fill='var(--chart-1)'
                        fillOpacity={0.22}
                        strokeWidth={2}
                      />
                      <Area
                        isAnimationActive={false}
                        type='monotone'
                        dataKey='active'
                        name='In flight'
                        stroke='var(--chart-2)'
                        fill='var(--chart-2)'
                        fillOpacity={0.14}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              <div className='min-w-0 lg:col-span-4'>
                <ChartCard
                  title='Achievement by Year'
                  description={`${activeAch.month} · ${activeAch.deliverables} deliverables (${activeAch.velocity}% velocity)`}
                  caption='Monthly project achievement milestones'
                  action={
                    <Trophy
                      className='size-4 text-amber-500'
                      aria-hidden='true'
                    />
                  }
                >
                  <div className='mb-3 flex flex-wrap gap-1'>
                    {PM_ACHIEVEMENT_BY_YEAR.map((item, idx) => (
                      <button
                        key={item.month}
                        type='button'
                        onClick={() => setSelectedAchIdx(idx)}
                        className={cn(
                          'rounded-md border px-2 py-1 text-[11px] transition-colors',
                          selectedAchIdx === idx
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'hover:bg-muted/60'
                        )}
                      >
                        {item.month}
                      </button>
                    ))}
                  </div>
                  <ResponsiveContainer width='100%' height={180}>
                    <BarChart data={PM_ACHIEVEMENT_BY_YEAR}>
                      <XAxis
                        dataKey='month'
                        tickFormatter={(v: string) => v.slice(0, 3)}
                        stroke='var(--muted-foreground)'
                        fontSize={11}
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
                        dataKey='deliverables'
                        name='Deliverables'
                        radius={[4, 4, 0, 0]}
                      >
                        {PM_ACHIEVEMENT_BY_YEAR.map((entry, idx) => (
                          <Cell
                            key={entry.month}
                            fill={
                              idx === selectedAchIdx
                                ? 'var(--primary)'
                                : 'var(--chart-1)'
                            }
                            fillOpacity={idx === selectedAchIdx ? 1 : 0.45}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              <div className='min-w-0 lg:col-span-3'>
                <ChartCard
                  title='Project Efficiency'
                  description='Portfolio schedule health'
                  caption='Donut chart showing percentages of projects on track, at risk, or completed'
                >
                  <div className='flex flex-col items-center gap-3'>
                    <div className='h-[155px] w-full max-w-[170px]'>
                      <ResponsiveContainer width='100%' height={155}>
                        <PieChart>
                          <Pie
                            isAnimationActive={false}
                            data={PM_EFFICIENCY_PIE}
                            dataKey='value'
                            nameKey='name'
                            innerRadius={42}
                            outerRadius={66}
                            paddingAngle={3}
                          >
                            {PM_EFFICIENCY_PIE.map((item) => (
                              <Cell key={item.name} fill={item.fill} />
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
                    <ul className='w-full space-y-1.5 text-xs'>
                      {PM_EFFICIENCY_PIE.map((item) => (
                        <li
                          key={item.name}
                          className='flex items-center justify-between gap-2'
                        >
                          <span className='flex items-center gap-2 text-muted-foreground'>
                            <span
                              className='size-2 rounded-full'
                              style={{ backgroundColor: item.fill }}
                              aria-hidden='true'
                            />
                            {item.name}
                          </span>
                          <span className='font-medium tabular-nums'>
                            {item.value}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </ChartCard>
              </div>
            </div>

            <div className='grid gap-4 lg:grid-cols-12'>
              <div className='space-y-4 lg:col-span-4'>
                <Card className='min-w-0 shadow-none'>
                  <CardHeader className='flex flex-row items-center justify-between space-y-0'>
                    <CardTitle className='text-base font-semibold'>
                      Reminders
                    </CardTitle>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      onClick={() => setRemOpen(true)}
                      className='h-8 gap-1'
                    >
                      <BellPlus className='size-3.5' aria-hidden='true' />
                      Set Reminder
                    </Button>
                  </CardHeader>
                  <CardContent className='space-y-2'>
                    {reminders.map((rem) => (
                      <div
                        key={rem.id}
                        className='rounded-md border bg-muted/20 p-2.5 text-xs'
                      >
                        <div className='font-medium'>{rem.title}</div>
                        <div className='text-muted-foreground'>{rem.time}</div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className='min-w-0 shadow-none'>
                  <CardHeader>
                    <CardTitle className='text-base font-semibold'>
                      Team
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      Active engineering & product leads
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='space-y-2.5'>
                    {PM_TEAM.map((m) => (
                      <div
                        key={m.name}
                        className='flex items-center justify-between rounded-md border px-3 py-2 text-xs'
                      >
                        <div>
                          <div className='font-medium'>{m.name}</div>
                          <div className='text-muted-foreground'>{m.role}</div>
                        </div>
                        <Badge variant='secondary'>{m.allocation}</Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <ChartCard
                  title='Sprint Burn & Hours'
                  description='Planned vs completed story velocity'
                  caption='Line chart comparing planned versus actual sprint delivery points'
                >
                  <ResponsiveContainer width='100%' height={160}>
                    <LineChart data={PM_REPORTS_BUDGET}>
                      <CartesianGrid
                        vertical={false}
                        stroke='var(--border)'
                        strokeDasharray='3 3'
                      />
                      <XAxis
                        dataKey='sprint'
                        stroke='var(--muted-foreground)'
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke='var(--muted-foreground)'
                        fontSize={11}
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
                      <Line
                        isAnimationActive={false}
                        type='monotone'
                        dataKey='planned'
                        name='Planned'
                        stroke='var(--chart-2)'
                        strokeWidth={2}
                        dot={false}
                      />
                      <Line
                        isAnimationActive={false}
                        type='monotone'
                        dataKey='actual'
                        name='Actual'
                        stroke='var(--chart-1)'
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              <Card className='min-w-0 shadow-none lg:col-span-8'>
                <CardHeader className='flex flex-row items-center justify-between space-y-0'>
                  <CardTitle className='text-base font-semibold'>
                    Recent Projects
                  </CardTitle>
                  <Button asChild size='sm' variant='outline'>
                    <Link
                      to='/dashboards/project-management/detail'
                      search={{
                        projectId: visibleProjects[0]?.id ?? 'PRJ-101',
                      }}
                    >
                      Open project view
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <DataTableToolbar
                    table={table}
                    searchPlaceholder='Search project, client...'
                    filters={[
                      {
                        columnId: 'status',
                        title: 'Filters',
                        options: [
                          { label: 'On Track', value: 'on-track' },
                          { label: 'At Risk', value: 'at-risk' },
                        ],
                      },
                    ]}
                  />

                  {table.getRowModel().rows.length === 0 ? (
                    <DataState
                      variant='filtered-empty'
                      title='No matching projects'
                      description='Adjust search query or status filter.'
                      actionLabel='Reset filters'
                      onAction={() => {
                        setGlobalFilter('')
                        setDateRange(undefined)
                        table.resetColumnFilters()
                      }}
                    />
                  ) : (
                    <div className='overflow-x-auto rounded-md border'>
                      <Table>
                        <TableHeader>
                          {table.getHeaderGroups().map((hg) => (
                            <TableRow key={hg.id}>
                              {hg.headers.map((header) => (
                                <TableHead key={header.id}>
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
                            <TableRow key={row.id}>
                              {row.getVisibleCells().map((cell) => (
                                <TableCell key={cell.id}>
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

                  <DataTablePagination table={table} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value='reports'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Monthly Delivery &amp; Burn Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width='100%' height={260}>
                  <BarChart data={PM_OVERVIEW_SERIES}>
                    <CartesianGrid
                      vertical={false}
                      stroke='var(--border)'
                      strokeDasharray='3 3'
                    />
                    <XAxis dataKey='month' stroke='var(--muted-foreground)' />
                    <YAxis stroke='var(--muted-foreground)' />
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
                      dataKey='completed'
                      name='Completed'
                      fill='var(--chart-1)'
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      isAnimationActive={false}
                      dataKey='active'
                      name='Active'
                      fill='var(--chart-2)'
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='activities'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Portfolio Activity Stream
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-2 text-xs'>
                {INITIAL_PM_PROJECTS.slice(0, 5).map((p) => (
                  <div
                    key={p.id}
                    className='flex items-center justify-between rounded-md border p-3'
                  >
                    <span>
                      <strong>{p.lead}</strong> updated milestone status on{' '}
                      <strong>{p.name}</strong>
                    </span>
                    <Badge variant='secondary'>{p.progress}% done</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={remOpen} onOpenChange={setRemOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add project reminder</DialogTitle>
              <DialogDescription>
                Schedule a follow-up milestone check-in.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='pm-rem-title'>Reminder title</Label>
                <Input
                  id='pm-rem-title'
                  value={remTitle}
                  onChange={(e) => setRemTitle(e.target.value)}
                  placeholder='Audit release readiness'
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
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setRemOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type='button'
                onClick={() => {
                  if (!remTitle.trim()) return
                  setReminders((prev) => [
                    {
                      id: `rem-${Date.now()}`,
                      title: remTitle.trim(),
                      time: remTime,
                    },
                    ...prev,
                  ])
                  setRemTitle('')
                  setRemOpen(false)
                  toast.success('Scheduled project reminder.')
                }}
              >
                Save reminder
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
