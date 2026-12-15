import { useMemo, useState } from 'react'
import { endOfDay, parseISO, startOfDay } from 'date-fns'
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
  Briefcase,
  CalendarClock,
  Check,
  Download,
  Laptop,
  MoreHorizontal,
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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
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
import {
  Tooltip as UiTooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { BarList } from '@/components/dashboard/bar-list'
import { ChartCard } from '@/components/dashboard/chart-card'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableBulkActions,
  DataTableColumnHeader,
  DataTablePagination,
  DataTableToolbar,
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
  dates: string
  reason: string
  decision: 'pending' | 'approved' | 'declined'
}

type HrEmployee = (typeof HR_EMPLOYEES)[number]
type HrAgendaItem = (typeof HR_NEXT_AGENDA)[number]

export function HrDashboard() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const [employees, setEmployees] = useState<HrEmployee[]>(HR_EMPLOYEES)
  const [selectedDay, setSelectedDay] = useState(0)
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
    pageSize: 5,
  })
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([
    {
      id: 'lv-1',
      employee: 'Maya Lin',
      dates: 'Dec 18 – Dec 22',
      reason: 'Annual family leave',
      decision: 'pending',
    },
    {
      id: 'lv-2',
      employee: 'Darius Vance',
      dates: 'Dec 24 – Dec 26',
      reason: 'Year-end travel',
      decision: 'pending',
    },
  ])

  const columns = useMemo<ColumnDef<HrEmployee>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
            aria-label='Select all employees'
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(!!v)}
            aria-label={`Select ${row.original.name}`}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Name' />
        ),
        cell: ({ row }) => (
          <button
            type='button'
            onClick={() => setSelectedEmployee(row.original)}
            className='text-start hover:underline'
          >
            <div className='font-medium'>{row.original.name}</div>
            <div className='text-xs text-muted-foreground'>
              {row.original.role}
            </div>
          </button>
        ),
      },
      {
        accessorKey: 'department',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Department' />
        ),
        filterFn: (row, id, value: string[]) =>
          !value?.length || value.includes(row.getValue(id)),
      },
      {
        accessorKey: 'location',
        header: 'Location',
        cell: ({ row }) => (
          <span className='text-muted-foreground'>{row.original.location}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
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
        filterFn: (row, id, value: string[]) =>
          !value?.length || value.includes(row.getValue(id)),
      },
      {
        accessorKey: 'attendance',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Attendance'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='text-end font-medium tabular-nums'>
            {row.original.attendance}
          </div>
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
                  className='size-8'
                >
                  <MoreHorizontal className='size-4' aria-hidden='true' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem
                  onSelect={() => setSelectedEmployee(row.original)}
                >
                  Inspect profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() =>
                    toast.info(
                      `Sent 1:1 check-in invite to ${row.original.name}.`
                    )
                  }
                >
                  Schedule 1:1
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    []
  )

  const visibleEmployees = useMemo(() => {
    if (!dateRange?.from) return employees
    const min = startOfDay(dateRange.from)
    const max = endOfDay(dateRange.to ?? dateRange.from)
    return employees.filter((e) => {
      const d = parseISO(e.lastCheckIn)
      return d >= min && d <= max
    })
  }, [employees, dateRange])

  const attendanceSeries = useMemo(() => {
    if (!dateRange?.from) return HR_ATTENDANCE_SERIES
    const min = startOfDay(dateRange.from)
    const max = endOfDay(dateRange.to ?? dateRange.from)
    const matched = HR_ATTENDANCE_SERIES.filter((row) => {
      const d = parseISO(row.date)
      return d >= min && d <= max
    })
    return matched.length > 0 ? matched : HR_ATTENDANCE_SERIES
  }, [dateRange])

  const attendanceMix = useMemo(() => {
    const totals = attendanceSeries.reduce(
      (acc, row) => ({
        present: acc.present + row.present,
        remote: acc.remote + row.remote,
        leave: acc.leave + row.leave,
      }),
      { present: 0, remote: 0, leave: 0 }
    )
    return [
      { name: 'On-site', value: totals.present, fill: 'var(--chart-1)' },
      { name: 'Remote', value: totals.remote, fill: 'var(--chart-2)' },
      { name: 'On Leave', value: totals.leave, fill: 'var(--chart-3)' },
    ]
  }, [attendanceSeries])

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: visibleEmployees,
    columns,
    state: {
      sorting,
      rowSelection,
      globalFilter,
      pagination,
    },
    enableRowSelection: true,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    globalFilterFn: (row, _id, filterValue) => {
      const q = String(filterValue).toLowerCase()
      return (
        row.original.name.toLowerCase().includes(q) ||
        row.original.department.toLowerCase().includes(q) ||
        row.original.role.toLowerCase().includes(q)
      )
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <PageHeader
          title='People & HR Operations'
          description='Workforce attendance, device inventory, upcoming meetings, and employee directory.'
          actions={
            <>
              <DateRangePicker
                value={dateRange}
                onChange={(next) => {
                  setDateRange(next)
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
              />
              <Button
                type='button'
                variant='outline'
                className='h-9 gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-hr-directory-demo.csv',
                    [
                      'id',
                      'name',
                      'department',
                      'location',
                      'status',
                      'attendance',
                      'kpi',
                    ],
                    visibleEmployees.map((e) => [
                      e.id,
                      e.name,
                      e.department,
                      e.location,
                      e.status,
                      e.attendance,
                      e.kpi,
                    ])
                  )
                  toast.success('Exported HR roster snapshot (CSV).')
                }}
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
            </>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Total Employees'
            value='176'
            delta='+8 hires in Q4'
            deltaTone='positive'
            icon={<Users className='size-4' />}
          />
          <KpiCard
            title='Attendance Overview'
            value='96.4%'
            delta='+1.2% vs last month'
            deltaTone='positive'
            icon={<UserCheck className='size-4' />}
          />
          <KpiCard
            title='Leave Requests'
            value={String(
              leaveRequests.filter((l) => l.decision === 'pending').length
            )}
            delta='Awaiting manager sign-off'
            deltaTone='neutral'
            icon={<CalendarClock className='size-4' />}
          />
          <KpiCard
            title='Average KPI'
            value='93.4%'
            delta='Open roles: 11 active'
            deltaTone='positive'
            icon={<Briefcase className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-7'>
            <ChartCard
              title='Attendance Report'
              description='On-site, remote, and scheduled leave headcount'
              caption='Stacked bar chart of daily employee attendance across on-site, remote, and leave'
              action={
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  onClick={() => setAttendanceModalOpen(true)}
                  className='h-8 text-xs'
                >
                  See Detail
                </Button>
              }
            >
              <ResponsiveContainer width='100%' height={250}>
                <BarChart data={attendanceSeries}>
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
                  <Bar
                    isAnimationActive={false}
                    dataKey='present'
                    name='On-site'
                    stackId='att'
                    fill='var(--chart-1)'
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey='remote'
                    name='Remote'
                    stackId='att'
                    fill='var(--chart-2)'
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey='leave'
                    name='On Leave'
                    stackId='att'
                    fill='var(--chart-3)'
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-5'>
            <ChartCard
              title='Attendance Mix'
              description='Headcount distribution across work modes'
              caption='Donut chart showing share of On-site, Remote, and On Leave attendance shifts'
            >
              <div className='flex flex-col items-center gap-4 sm:flex-row'>
                <div className='h-[195px] w-full max-w-[195px]'>
                  <ResponsiveContainer width='100%' height={195}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={attendanceMix}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={48}
                        outerRadius={74}
                        paddingAngle={3}
                      >
                        {attendanceMix.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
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
                  {attendanceMix.map((entry) => {
                    const totalShifts = Math.max(
                      1,
                      attendanceMix.reduce((s, row) => s + row.value, 0)
                    )
                    return (
                      <li
                        key={entry.name}
                        className='flex items-center justify-between gap-2'
                      >
                        <span className='flex items-center gap-2 text-muted-foreground'>
                          <span
                            className='size-2.5 rounded-full'
                            style={{ backgroundColor: entry.fill }}
                            aria-hidden='true'
                          />
                          {entry.name}
                        </span>
                        <span className='font-medium tabular-nums'>
                          {entry.value} (
                          {Math.round((entry.value / totalShifts) * 100)}%)
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Department Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BarList items={HR_DEPT_PERFORMANCE} />
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Today Used Devices
              </CardTitle>
              <Laptop
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-4'>
              {HR_DEVICE_USAGE.map((device) => (
                <div key={device.label} className='space-y-1.5 text-xs'>
                  <div className='flex items-center justify-between'>
                    <span className='font-medium'>{device.label}</span>
                    <span className='text-muted-foreground tabular-nums'>
                      {device.valueLabel}
                    </span>
                  </div>
                  <Progress value={device.percent} className='h-2' />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Upcoming Time Off
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-2.5'>
              {leaveRequests.map((req) => (
                <div
                  key={req.id}
                  className='flex items-center justify-between gap-2 rounded-md border p-2.5 text-xs'
                >
                  <div className='min-w-0'>
                    <p className='truncate font-medium'>{req.employee}</p>
                    <p className='truncate text-muted-foreground'>
                      {req.dates} · {req.reason}
                    </p>
                  </div>
                  {req.decision === 'pending' ? (
                    <div className='flex shrink-0 items-center gap-1'>
                      <Button
                        type='button'
                        size='icon'
                        variant='outline'
                        aria-label={`Approve leave for ${req.employee}`}
                        className='size-7'
                        onClick={() => {
                          setLeaveRequests((prev) =>
                            prev.map((r) =>
                              r.id === req.id
                                ? { ...r, decision: 'approved' }
                                : r
                            )
                          )
                          toast.success(`Approved leave for ${req.employee}.`)
                        }}
                      >
                        <Check className='size-3.5' aria-hidden='true' />
                      </Button>
                      <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        aria-label={`Decline leave for ${req.employee}`}
                        className='size-7'
                        onClick={() => {
                          setLeaveRequests((prev) =>
                            prev.map((r) =>
                              r.id === req.id
                                ? { ...r, decision: 'declined' }
                                : r
                            )
                          )
                          toast.info(`Declined leave for ${req.employee}.`)
                        }}
                      >
                        <X className='size-3.5' aria-hidden='true' />
                      </Button>
                    </div>
                  ) : (
                    <StatusBadge
                      label={req.decision}
                      tone={req.decision === 'approved' ? 'success' : 'failed'}
                    />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-6'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Work Calendar (7 Days)
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='grid grid-cols-7 gap-1'>
                {HR_WORK_WEEK.map((slot, idx) => (
                  <button
                    key={slot.day}
                    type='button'
                    onClick={() => setSelectedDay(idx)}
                    aria-label={slot.day}
                    className={cn(
                      'rounded-md border px-1 py-2 text-center text-[11px] transition-colors',
                      selectedDay === idx
                        ? 'border-primary bg-primary font-semibold text-primary-foreground'
                        : 'hover:bg-muted/50'
                    )}
                  >
                    {slot.short}
                  </button>
                ))}
              </div>
              <ul className='space-y-1.5 rounded-md border bg-muted/20 p-3 text-xs'>
                {HR_WORK_WEEK[selectedDay].agenda.map((item) => (
                  <li key={item} className='font-medium'>
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-6'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Your Next Agenda
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-2.5'>
              {HR_NEXT_AGENDA.map((item) => (
                <div
                  key={item.id}
                  className='flex items-center justify-between gap-2 rounded-lg border p-3 text-xs'
                >
                  <div className='min-w-0'>
                    <p className='truncate font-semibold'>{item.title}</p>
                    <p className='text-muted-foreground'>{item.time}</p>
                    <p className='text-muted-foreground'>{item.room}</p>
                  </div>
                  <Button
                    type='button'
                    size='sm'
                    variant='secondary'
                    className='h-8 shrink-0 gap-1'
                    onClick={() => setActiveMeeting(item)}
                  >
                    <Video className='size-3.5' aria-hidden='true' />
                    Join meeting
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
            <CardTitle className='text-base font-semibold'>
              All Employees
            </CardTitle>
            <Button
              type='button'
              size='sm'
              variant='outline'
              className='h-8 gap-1.5 text-xs'
              onClick={() => {
                downloadCsv(
                  'volum-all-employees-demo.csv',
                  ['id', 'name', 'department', 'location', 'status', 'att'],
                  table
                    .getFilteredRowModel()
                    .rows.map(({ original: e }) => [
                      e.id,
                      e.name,
                      e.department,
                      e.location,
                      e.status,
                      e.attendance,
                    ])
                )
                toast.success('Exported employee table (CSV).')
              }}
            >
              <Download className='size-3.5' aria-hidden='true' />
              Export
            </Button>
          </CardHeader>
          <CardContent className='space-y-4'>
            <DataTableToolbar
              table={table}
              searchPlaceholder='Search employee or dept...'
              filters={[
                {
                  columnId: 'department',
                  title: 'Department',
                  options: [
                    { label: 'Engineering', value: 'Engineering' },
                    { label: 'Product & Design', value: 'Product & Design' },
                    { label: 'Revenue & Sales', value: 'Revenue & Sales' },
                    { label: 'Operations', value: 'Operations' },
                  ],
                },
                {
                  columnId: 'status',
                  title: 'Status',
                  options: [
                    { label: 'Active', value: 'active' },
                    { label: 'Remote', value: 'remote' },
                    { label: 'On leave', value: 'leave' },
                  ],
                },
              ]}
            />

            {table.getRowModel().rows.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No matching employees'
                description='Adjust search query or department filter.'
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
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && 'selected'}
                      >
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
            <TooltipProvider>
              <DataTableBulkActions table={table} entityName='employee'>
                <UiTooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-8 text-xs'
                      onClick={() => {
                        const selected = table
                          .getFilteredSelectedRowModel()
                          .rows.map((r) => r.original.id)
                        const idSet = new Set(selected)
                        setEmployees((prev) =>
                          prev.map((emp) =>
                            idSet.has(emp.id)
                              ? { ...emp, status: 'active' }
                              : emp
                          )
                        )
                        table.resetRowSelection()
                        toast.success(
                          `Marked ${selected.length} employee(s) active.`
                        )
                      }}
                    >
                      Mark active
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Set selected employees active</TooltipContent>
                </UiTooltip>
                <UiTooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-8 text-xs'
                      onClick={() => {
                        const selected = table
                          .getFilteredSelectedRowModel()
                          .rows.map((r) => r.original.id)
                        const idSet = new Set(selected)
                        setEmployees((prev) =>
                          prev.map((emp) =>
                            idSet.has(emp.id)
                              ? { ...emp, status: 'remote' }
                              : emp
                          )
                        )
                        table.resetRowSelection()
                        toast.success(
                          `Marked ${selected.length} employee(s) remote.`
                        )
                      }}
                    >
                      Mark remote
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Set selected employees remote</TooltipContent>
                </UiTooltip>
                <UiTooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-8 gap-1 text-xs'
                      onClick={() => {
                        const rows = table
                          .getFilteredSelectedRowModel()
                          .rows.map((r) => r.original)
                        downloadCsv(
                          'volum-selected-employees-demo.csv',
                          [
                            'id',
                            'name',
                            'department',
                            'location',
                            'status',
                            'attendance',
                            'kpi',
                          ],
                          rows.map((e) => [
                            e.id,
                            e.name,
                            e.department,
                            e.location,
                            e.status,
                            e.attendance,
                            e.kpi,
                          ])
                        )
                        table.resetRowSelection()
                        toast.success(
                          `Exported ${rows.length} selected employee(s).`
                        )
                      }}
                    >
                      <Download className='size-3.5' aria-hidden='true' />
                      Export selected
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Export selected rows CSV</TooltipContent>
                </UiTooltip>
              </DataTableBulkActions>
            </TooltipProvider>
          </CardContent>
        </Card>

        <Sheet
          open={Boolean(selectedEmployee)}
          onOpenChange={() => setSelectedEmployee(null)}
        >
          <SheetContent>
            <SheetHeader>
              <SheetTitle>{selectedEmployee?.name}</SheetTitle>
              <SheetDescription>
                {selectedEmployee?.role} · {selectedEmployee?.department}
              </SheetDescription>
            </SheetHeader>
            {selectedEmployee && (
              <dl className='mt-6 space-y-3 text-sm'>
                <div className='flex justify-between border-b pb-2'>
                  <dt className='text-muted-foreground'>Employee ID</dt>
                  <dd className='font-medium'>{selectedEmployee.id}</dd>
                </div>
                <div className='flex justify-between border-b pb-2'>
                  <dt className='text-muted-foreground'>Primary hub</dt>
                  <dd>{selectedEmployee.location}</dd>
                </div>
                <div className='flex justify-between border-b pb-2'>
                  <dt className='text-muted-foreground'>Trailing attendance</dt>
                  <dd className='font-semibold tabular-nums'>
                    {selectedEmployee.attendance}
                  </dd>
                </div>
                <div className='flex justify-between border-b pb-2'>
                  <dt className='text-muted-foreground'>Quarterly KPI</dt>
                  <dd>
                    <Badge variant='secondary'>{selectedEmployee.kpi}%</Badge>
                  </dd>
                </div>
              </dl>
            )}
          </SheetContent>
        </Sheet>

        <Dialog
          open={attendanceModalOpen}
          onOpenChange={setAttendanceModalOpen}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Daily Attendance Breakdown</DialogTitle>
              <DialogDescription>
                Weekly attendance totals across on-site, remote, and approved
                leave.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-2 text-xs'>
              {HR_ATTENDANCE_SERIES.map((row) => (
                <div
                  key={row.day}
                  className='flex items-center justify-between rounded-md border px-3 py-2'
                >
                  <span className='font-medium'>{row.day}</span>
                  <span className='text-muted-foreground tabular-nums'>
                    On-site {row.present} · Remote {row.remote} · Leave{' '}
                    {row.leave}
                  </span>
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button
                type='button'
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
          <DialogContent className='sm:max-w-md'>
            <DialogHeader>
              <DialogTitle>{activeMeeting?.title}</DialogTitle>
              <DialogDescription>
                {activeMeeting?.time} · {activeMeeting?.room}
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-3 text-sm'>
              <div className='flex items-center justify-between rounded-md border p-3'>
                <Label htmlFor='meeting-mic-switch'>Join with microphone</Label>
                <Switch
                  id='meeting-mic-switch'
                  checked={micEnabled}
                  onCheckedChange={setMicEnabled}
                />
              </div>
              <div className='flex items-center justify-between rounded-md border p-3'>
                <Label htmlFor='meeting-cam-switch'>Join with camera</Label>
                <Switch
                  id='meeting-cam-switch'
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
                  const title = activeMeeting?.title ?? 'meeting'
                  setActiveMeeting(null)
                  toast.success(
                    `Connected to ${title} (mic ${micEnabled ? 'on' : 'muted'}, camera ${camEnabled ? 'on' : 'off'}).`
                  )
                }}
              >
                Launch session
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
