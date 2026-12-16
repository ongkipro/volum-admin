import { useMemo, useState } from 'react'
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
  ArrowUpRight,
  CalendarClock,
  Check,
  Download,
  MoreHorizontal,
  Search,
  Star,
  UserCheck,
  Users,
  Video,
  X,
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
import { downloadCsv } from '@/lib/csv'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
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
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableBulkActions,
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  HR_ATTENDANCE_SERIES,
  HR_DEPT_PERFORMANCE,
  HR_DEVICE_USAGE,
  HR_EMPLOYEES,
  HR_NEXT_AGENDA,
  HR_WORK_WEEK,
} from './operations-data'

type LeaveRequest = {
  id: string
  employee: string
  avatar: string
  dates: string
  reason: string
  decision: 'pending' | 'approved' | 'declined'
}

type HrEmployee = (typeof HR_EMPLOYEES)[number]
type HrAgendaItem = (typeof HR_NEXT_AGENDA)[number]

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
}

const DEVICE_ARCH = [
  { name: 'Macbook', value: 80, opacity: 0.92 },
  { name: 'Keyboard', value: 13, opacity: 0.55 },
  { name: 'Headphones', value: 7, opacity: 0.25 },
]

const ATTENDANCE_MATRIX = [
  [
    'bg-muted',
    'bg-muted',
    'bg-foreground/20',
    'bg-foreground/55',
    'bg-muted',
    'bg-muted',
  ],
  [
    'bg-muted',
    'bg-foreground/20',
    'bg-foreground/55',
    'bg-foreground',
    'bg-foreground/20',
    'bg-muted',
  ],
  [
    'bg-foreground/20',
    'bg-foreground/55',
    'bg-foreground',
    'bg-foreground/55',
    'bg-foreground',
    'bg-foreground/20',
  ],
  [
    'bg-foreground/55',
    'bg-foreground',
    'bg-foreground',
    'bg-foreground',
    'bg-foreground/55',
    'bg-foreground/55',
  ],
  [
    'bg-foreground',
    'bg-foreground',
    'bg-foreground',
    'bg-foreground',
    'bg-foreground',
    'bg-foreground/55',
  ],
]

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function HrDashboard() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(2026, 10, 19),
    to: new Date(2026, 11, 16),
  })
  const [employees, setEmployees] = useState<HrEmployee[]>(HR_EMPLOYEES)
  const [selectedDay, setSelectedDay] = useState(2)
  const [attendanceModalOpen, setAttendanceModalOpen] = useState(false)
  const [activeMeeting, setActiveMeeting] = useState<HrAgendaItem | null>(null)
  const [micEnabled, setMicEnabled] = useState(true)
  const [camEnabled, setCamEnabled] = useState(true)
  const [selectedEmployee, setSelectedEmployee] = useState<HrEmployee | null>(
    null
  )
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState({})
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 6,
  })
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([
    {
      id: 'lv-1',
      employee: 'Maya Lin',
      avatar: '/images/avatars/avatar-2.jpg',
      dates: 'Dec 18 – Dec 22',
      reason: 'Annual family leave',
      decision: 'pending',
    },
    {
      id: 'lv-2',
      employee: 'Darius Vance',
      avatar: '/images/avatars/avatar-1.jpg',
      dates: 'Dec 24 – Dec 26',
      reason: 'Sick leave carryover',
      decision: 'pending',
    },
    {
      id: 'lv-3',
      employee: 'Rina Santoso',
      avatar: '/images/avatars/avatar-10.jpg',
      dates: 'Jan 04 – Jan 06',
      reason: 'Conference travel',
      decision: 'pending',
    },
  ])

  const columns = useMemo<ColumnDef<HrEmployee>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            aria-label='Select all employees'
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(Boolean(v))}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${row.original.name}`}
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
          />
        ),
        enableSorting: false,
      },
      {
        accessorKey: 'name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Employee' />
        ),
        cell: ({ row }) => (
          <div className='flex items-center gap-2.5'>
            <Avatar className='size-8 shrink-0 border'>
              <AvatarImage src={row.original.avatar} alt='' />
              <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
            </Avatar>
            <div className='min-w-0'>
              <button
                type='button'
                onClick={() => setSelectedEmployee(row.original)}
                className='block truncate text-start font-medium hover:underline'
              >
                {row.original.name}
              </button>
              <div className='truncate text-xs text-muted-foreground'>
                {row.original.email}
              </div>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'role',
        header: 'Role',
        cell: ({ row }) => (
          <span className='text-muted-foreground'>{row.original.role}</span>
        ),
      },
      {
        accessorKey: 'department',
        header: 'Departments',
        cell: ({ row }) => (
          <Badge variant='outline' className='font-normal whitespace-nowrap'>
            {row.original.department}
          </Badge>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.status}
            tone={
              row.original.status === 'active'
                ? 'success'
                : row.original.status === 'remote'
                  ? 'processing'
                  : 'warning'
            }
          />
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
                aria-label={`Actions for ${row.original.name}`}
                className='size-8'
              >
                <MoreHorizontal className='size-4' aria-hidden='true' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem
                onSelect={() => setSelectedEmployee(row.original)}
              >
                View profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() =>
                  setEmployees((prev) =>
                    prev.map((e) =>
                      e.id === row.original.id ? { ...e, status: 'active' } : e
                    )
                  )
                }
              >
                Mark on-site active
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
    data: employees,
    columns,
    state: { sorting, globalFilter, rowSelection, pagination },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const activeDayAgenda = HR_WORK_WEEK[selectedDay] ?? HR_WORK_WEEK[0]

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h1 className='text-2xl font-bold tracking-tight'>
            People &amp; HR Operations
          </h1>
          <div className='flex flex-wrap items-center gap-2'>
            <DateRangePicker value={dateRange} onChange={setDateRange} />
            <Button
              type='button'
              size='sm'
              className='h-9 gap-1.5'
              onClick={() => {
                downloadCsv(
                  'volum-hr-directory-demo.csv',
                  ['id', 'name', 'role', 'department', 'attendance', 'status'],
                  employees.map((e) => [
                    e.id,
                    e.name,
                    e.role,
                    e.department,
                    e.attendance,
                    e.status,
                  ])
                )
                toast.success('Exported People & HR employee roster (CSV).')
              }}
            >
              <Download className='size-4' aria-hidden='true' />
              Export
            </Button>
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          {[
            {
              title: 'Total Employees',
              value: '1,198',
              delta: '+2.8% vs last week',
              tone: 'text-emerald-600 dark:text-emerald-400',
              icon: Users,
            },
            {
              title: 'Attendance Rate',
              value: '90.3%',
              delta: '+2.7% vs last week',
              tone: 'text-emerald-600 dark:text-emerald-400',
              icon: UserCheck,
            },
            {
              title: 'Leave Requests',
              value: String(
                leaveRequests.filter((l) => l.decision === 'pending').length +
                  115
              ),
              delta: '-0.5% vs last week',
              tone: 'text-rose-600 dark:text-rose-400',
              icon: CalendarClock,
            },
            {
              title: 'Average KPI',
              value: '8.9/10',
              delta: '+0.8% vs last week',
              tone: 'text-emerald-600 dark:text-emerald-400',
              icon: Star,
            },
          ].map((k) => (
            <Card key={k.title} className='shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium text-muted-foreground'>
                  {k.title}
                </CardTitle>
                <k.icon
                  className='size-4 text-muted-foreground'
                  aria-hidden='true'
                />
              </CardHeader>
              <CardContent className='space-y-2'>
                <div className='text-2xl font-bold tracking-tight tabular-nums'>
                  {k.value}
                </div>
                <div className='flex items-center justify-between text-xs'>
                  <span className={cn('font-medium', k.tone)}>{k.delta}</span>
                  <button
                    type='button'
                    onClick={() => setAttendanceModalOpen(true)}
                    className='inline-flex items-center gap-0.5 text-muted-foreground hover:text-foreground'
                  >
                    View details
                    <ArrowUpRight className='size-3.5' aria-hidden='true' />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className='grid gap-4 xl:grid-cols-3'>
          <Card className='min-w-0 shadow-none'>
            <CardHeader className='pb-3'>
              <CardTitle className='text-base font-semibold'>
                Total Employees
              </CardTitle>
              <CardDescription className='text-xs'>
                Employment contract distribution
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-3'>
                <div className='flex items-center gap-2'>
                  <span className='text-xl font-bold tabular-nums'>948</span>
                  <Badge variant='secondary' className='text-xs tabular-nums'>
                    +50
                  </Badge>
                </div>
                <span className='text-xs font-medium text-emerald-700 dark:text-emerald-400'>
                  Fulltime Employee
                </span>
              </div>
              <div className='flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3.5 py-3'>
                <div className='flex items-center gap-2'>
                  <span className='text-xl font-bold tabular-nums'>250</span>
                  <Badge variant='secondary' className='text-xs tabular-nums'>
                    -10
                  </Badge>
                </div>
                <span className='text-xs font-medium text-amber-700 dark:text-amber-400'>
                  Freelance Employee
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base font-semibold'>
                Attendance Mix
              </CardTitle>
              <CardDescription className='text-xs'>
                Daily check-in composition this month
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <div className='text-2xl font-bold tabular-nums'>90.3%</div>
                <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                  +2.0% since last month
                </div>
              </div>
              <div className='flex h-2 w-full gap-1 overflow-hidden rounded-full'>
                <span
                  className='rounded-full bg-foreground'
                  style={{ width: '75%' }}
                />
                <span
                  className='rounded-full bg-foreground/45'
                  style={{ width: '15%' }}
                />
                <span
                  className='rounded-full bg-muted'
                  style={{ width: '10%' }}
                />
              </div>
              <div className='flex flex-wrap items-center justify-between gap-2 text-xs'>
                <span>
                  On time <strong className='tabular-nums'>75%</strong>
                </span>
                <span>
                  Day off <strong className='tabular-nums'>15%</strong>
                </span>
                <span>
                  Sick leave <strong className='tabular-nums'>10%</strong>
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base font-semibold'>
                Today Used Devices
              </CardTitle>
            </CardHeader>
            <CardContent className='flex flex-wrap items-center justify-between gap-4'>
              <div className='relative h-28 w-32 shrink-0'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={DEVICE_ARCH}
                      dataKey='value'
                      nameKey='name'
                      startAngle={180}
                      endAngle={0}
                      cy='85%'
                      innerRadius={42}
                      outerRadius={56}
                      paddingAngle={2}
                      isAnimationActive={false}
                    >
                      {DEVICE_ARCH.map((d) => (
                        <Cell
                          key={d.name}
                          fill='var(--foreground)'
                          fillOpacity={d.opacity}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
                <div className='pointer-events-none absolute inset-x-0 bottom-2 text-center'>
                  <div className='text-xl font-bold tabular-nums'>100</div>
                  <div className='text-xs text-muted-foreground'>overall</div>
                </div>
              </div>
              <div className='min-w-0 flex-1 space-y-2 text-xs'>
                {HR_DEVICE_USAGE.map((dev, i) => (
                  <div
                    key={dev.label}
                    className='flex items-center justify-between gap-2'
                  >
                    <span className='inline-flex min-w-0 items-center gap-1.5 truncate text-muted-foreground'>
                      <span
                        className={cn(
                          'size-2 shrink-0 rounded-full',
                          [
                            'bg-foreground',
                            'bg-foreground/55',
                            'bg-foreground/25',
                          ][i]
                        )}
                        aria-hidden='true'
                      />
                      <span className='truncate'>{dev.label}</span>
                    </span>
                    <span className='font-semibold tabular-nums'>
                      {dev.percent}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 xl:grid-cols-12'>
          <div className='min-w-0 space-y-4 xl:col-span-8'>
            <ChartCard
              title='Attendance Overview'
              description='Mon–Fri workspace presence and remote split'
              caption='Stacked bar chart showing present, remote, and on-leave employees across weekdays'
              action={
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-8 text-xs'
                  onClick={() => setAttendanceModalOpen(true)}
                >
                  See Detail
                </Button>
              }
            >
              <ResponsiveContainer width='100%' height={210}>
                <BarChart data={HR_ATTENDANCE_SERIES}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='day'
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
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    isAnimationActive={false}
                    dataKey='present'
                    name='Present'
                    stackId='hr'
                    fill='var(--foreground)'
                    radius={[0, 0, 4, 4]}
                    maxBarSize={32}
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey='remote'
                    name='Remote'
                    stackId='hr'
                    fill='#10b981'
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <Card className='min-w-0 overflow-hidden py-0 shadow-none'>
              <div className='flex flex-wrap items-center justify-between gap-2 p-5'>
                <h2 className='text-base font-semibold'>All Employees</h2>
                <div className='relative w-56 sm:w-64'>
                  <Search
                    className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <Input
                    value={globalFilter}
                    onChange={(e) => setGlobalFilter(e.target.value)}
                    placeholder='Search employee...'
                    aria-label='Search employee directory'
                    className='h-9 ps-8 text-sm'
                  />
                </div>
              </div>

              {table.getFilteredRowModel().rows.length === 0 ? (
                <div className='border-t p-6'>
                  <DataState
                    variant='filtered-empty'
                    title='No matching employees'
                    description='Clear your search filter to see the team roster.'
                    actionLabel='Reset search'
                    onAction={() => setGlobalFilter('')}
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
                                header.id === 'select' && 'w-10 ps-5',
                                header.id === 'actions' && 'pe-5 text-end'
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
                        <TableRow
                          key={row.original.id}
                          data-state={row.getIsSelected() && 'selected'}
                        >
                          {row.getVisibleCells().map((cell) => (
                            <TableCell
                              key={cell.id}
                              className={cn(
                                'px-2',
                                cell.column.id === 'select' && 'ps-5',
                                cell.column.id === 'actions' && 'pe-5 text-end'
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

            <Card className='min-w-0 shadow-none'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-base font-semibold'>
                  Work Department Performance
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='flex h-2 w-full gap-1 overflow-hidden rounded-full'>
                  {HR_DEPT_PERFORMANCE.map((d, i) => (
                    <span
                      key={d.label}
                      className={cn(
                        'rounded-full',
                        [
                          'bg-foreground',
                          'bg-foreground/75',
                          'bg-foreground/50',
                          'bg-foreground/25',
                        ][i % 4]
                      )}
                      style={{ width: '25%' }}
                    />
                  ))}
                </div>
                <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
                  {HR_DEPT_PERFORMANCE.map((dept, i) => (
                    <div key={dept.label} className='space-y-1 text-xs'>
                      <div className='flex items-center gap-1.5 text-muted-foreground'>
                        <span
                          className={cn(
                            'size-2 rounded-full',
                            [
                              'bg-foreground',
                              'bg-foreground/75',
                              'bg-foreground/50',
                              'bg-foreground/25',
                            ][i % 4]
                          )}
                          aria-hidden='true'
                        />
                        {dept.label}
                      </div>
                      <div className='text-base font-bold tabular-nums'>
                        {dept.valueLabel}{' '}
                        <span className='text-xs font-normal text-muted-foreground'>
                          · {dept.sublabel}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className='min-w-0 space-y-4 xl:col-span-4'>
            <Card className='shadow-none'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-base font-semibold'>
                  Work Calendar
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3'>
                <div className='grid grid-cols-7 gap-1'>
                  {HR_WORK_WEEK.map((d, idx) => (
                    <Button
                      key={d.short}
                      type='button'
                      size='sm'
                      variant={selectedDay === idx ? 'default' : 'outline'}
                      className='h-9 flex-col gap-0 p-1 text-xs'
                      onClick={() => setSelectedDay(idx)}
                    >
                      <span>{d.short.slice(0, 1)}</span>
                      <span className='opacity-75'>{d.short.slice(1)}</span>
                    </Button>
                  ))}
                </div>
                <div className='divide-y rounded-lg border bg-muted/20 px-3 py-1 text-xs'>
                  {activeDayAgenda.agenda.map((item) => (
                    <div key={item} className='py-2 font-medium'>
                      {item}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-base font-semibold'>
                  Next Agenda
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3'>
                {HR_NEXT_AGENDA.map((item) => (
                  <div
                    key={item.id}
                    className='flex items-center justify-between gap-2 rounded-lg border p-3 text-xs'
                  >
                    <div className='min-w-0'>
                      <div className='truncate font-semibold'>{item.title}</div>
                      <div className='text-muted-foreground'>
                        {item.time} · {item.room}
                      </div>
                    </div>
                    <Button
                      type='button'
                      size='sm'
                      className='h-8 shrink-0 gap-1 text-xs'
                      onClick={() => setActiveMeeting(item)}
                    >
                      <Video className='size-3.5' aria-hidden='true' />
                      Join meeting
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader className='pb-2'>
                <CardTitle className='text-base font-semibold'>
                  Attendance Report
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3'>
                <div>
                  <div className='text-2xl font-bold tabular-nums'>78%</div>
                  <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                    +3.42% on-time arrival rate
                  </div>
                </div>
                <div className='space-y-1.5'>
                  {ATTENDANCE_MATRIX.map((row, rIdx) => (
                    <div key={rIdx} className='grid grid-cols-6 gap-1.5'>
                      {row.map((cls, cIdx) => (
                        <span
                          key={`${rIdx}-${cIdx}`}
                          className={cn('h-5 rounded-xs', cls)}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-base font-semibold'>
                  Upcoming Time Off
                </CardTitle>
              </CardHeader>
              <CardContent className='divide-y'>
                {leaveRequests.map((req) => (
                  <div
                    key={req.id}
                    className='flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0'
                  >
                    <div className='flex min-w-0 items-center gap-2.5'>
                      <Avatar className='size-8 shrink-0 border'>
                        <AvatarImage src={req.avatar} alt='' />
                        <AvatarFallback>
                          {getInitials(req.employee)}
                        </AvatarFallback>
                      </Avatar>
                      <div className='min-w-0'>
                        <div className='truncate text-sm font-medium'>
                          {req.employee}
                        </div>
                        <div className='truncate text-xs text-muted-foreground'>
                          {req.reason} · {req.dates}
                        </div>
                      </div>
                    </div>
                    {req.decision === 'pending' ? (
                      <div className='flex shrink-0 gap-1'>
                        <Button
                          type='button'
                          size='icon'
                          variant='outline'
                          aria-label={`Approve leave for ${req.employee}`}
                          className='size-8 text-emerald-600 dark:text-emerald-400'
                          onClick={() => {
                            setLeaveRequests((prev) =>
                              prev.map((row) =>
                                row.id === req.id
                                  ? { ...row, decision: 'approved' }
                                  : row
                              )
                            )
                            toast.success(`Approved ${req.employee} leave.`)
                          }}
                        >
                          <Check className='size-3.5' aria-hidden='true' />
                        </Button>
                        <Button
                          type='button'
                          size='icon'
                          variant='outline'
                          aria-label={`Decline leave for ${req.employee}`}
                          className='size-8 text-rose-600 dark:text-rose-400'
                          onClick={() => {
                            setLeaveRequests((prev) =>
                              prev.map((row) =>
                                row.id === req.id
                                  ? { ...row, decision: 'declined' }
                                  : row
                              )
                            )
                            toast.info(`Declined ${req.employee} leave.`)
                          }}
                        >
                          <X className='size-3.5' aria-hidden='true' />
                        </Button>
                      </div>
                    ) : (
                      <StatusBadge
                        label={req.decision}
                        tone={
                          req.decision === 'approved' ? 'success' : 'failed'
                        }
                      />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        <DataTableBulkActions table={table} entityName='employee'>
          <Button
            type='button'
            size='sm'
            variant='outline'
            className='h-8 text-xs'
            onClick={() => {
              const ids = new Set(
                table
                  .getFilteredSelectedRowModel()
                  .rows.map((r) => r.original.id)
              )
              setEmployees((prev) =>
                prev.map((e) =>
                  ids.has(e.id) ? { ...e, status: 'active' } : e
                )
              )
              table.resetRowSelection()
              toast.success('Updated selected employees to active.')
            }}
          >
            Mark active
          </Button>
        </DataTableBulkActions>
      </Main>

      <Sheet
        open={Boolean(selectedEmployee)}
        onOpenChange={(open) => {
          if (!open) setSelectedEmployee(null)
        }}
      >
        <SheetContent>
          {selectedEmployee && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedEmployee.name}</SheetTitle>
                <SheetDescription>
                  {selectedEmployee.role} · {selectedEmployee.department}
                </SheetDescription>
              </SheetHeader>
              <div className='mt-4 space-y-3 text-sm'>
                <div className='rounded-md border p-3'>
                  <div className='text-xs text-muted-foreground'>Location</div>
                  <div className='font-medium'>{selectedEmployee.location}</div>
                </div>
                <div className='rounded-md border p-3'>
                  <div className='text-xs text-muted-foreground'>
                    Attendance &amp; KPI
                  </div>
                  <div className='font-medium tabular-nums'>
                    {selectedEmployee.attendance} attendance ·{' '}
                    {selectedEmployee.kpi}/100 KPI
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={attendanceModalOpen} onOpenChange={setAttendanceModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Daily Attendance Detail</DialogTitle>
            <DialogDescription>
              Weekly presence log across workspace and remote teams.
            </DialogDescription>
          </DialogHeader>
          <div className='divide-y text-xs'>
            {HR_ATTENDANCE_SERIES.map((d) => (
              <div
                key={d.day}
                className='flex items-center justify-between py-2'
              >
                <span className='font-medium'>{d.day}</span>
                <span className='text-muted-foreground tabular-nums'>
                  {d.present} present · {d.remote} remote · {d.leave} leave
                </span>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setAttendanceModalOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(activeMeeting)}
        onOpenChange={(open) => {
          if (!open) setActiveMeeting(null)
        }}
      >
        <DialogContent className='sm:max-w-sm'>
          {activeMeeting && (
            <>
              <DialogHeader>
                <DialogTitle>{activeMeeting.title}</DialogTitle>
                <DialogDescription>{activeMeeting.room}</DialogDescription>
              </DialogHeader>
              <div className='space-y-3 py-2 text-xs'>
                <div className='flex items-center justify-between'>
                  <Label htmlFor='hr-mic-toggle'>Microphone enabled</Label>
                  <Switch
                    id='hr-mic-toggle'
                    checked={micEnabled}
                    onCheckedChange={setMicEnabled}
                  />
                </div>
                <div className='flex items-center justify-between'>
                  <Label htmlFor='hr-cam-toggle'>Camera enabled</Label>
                  <Switch
                    id='hr-cam-toggle'
                    checked={camEnabled}
                    onCheckedChange={setCamEnabled}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setActiveMeeting(null)}
                >
                  Cancel
                </Button>
                <Button
                  type='button'
                  onClick={() => {
                    toast.success(`Joined ${activeMeeting.title} (demo).`)
                    setActiveMeeting(null)
                  }}
                >
                  Connect now
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
