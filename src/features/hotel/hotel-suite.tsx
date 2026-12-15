import { useMemo, useRef, useState } from 'react'
import { addDays, format, parseISO } from 'date-fns'
import { Link } from '@tanstack/react-router'
import {
  type ColumnDef,
  type ColumnFiltersState,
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
  BedDouble,
  CalendarCheck,
  Check,
  DollarSign,
  Download,
  LayoutGrid,
  List,
  Plus,
  TrendingUp,
} from 'lucide-react'
import {
  Area,
  AreaChart,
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChartCard } from '@/components/dashboard/chart-card'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableBulkActions,
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { DataTableFacetedFilter } from '@/components/data-table/faceted-filter'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  HOTEL_CAMPAIGN_SERIES,
  HOTEL_RECENT_ACTIVITIES,
  HOTEL_RESERVATION_CHANNELS,
  HOTEL_REVENUE_BY_PERIOD,
  HOTEL_ROOM_SLOTS,
  type HotelBookingRow,
  INITIAL_HOTEL_BOOKINGS,
  SLOT_HOURS,
} from './hotel-data'

function getHotelStatusTone(status: HotelBookingRow['status']) {
  if (status === 'checked-in' || status === 'checked-out')
    return 'success' as const
  if (status === 'confirmed') return 'processing' as const
  return 'warning' as const
}

const ROOM_RATES: Record<HotelBookingRow['roomType'], number> = {
  'Courtyard Twin': 210,
  'Deluxe King': 260,
  'Junior Suite': 280,
  'Ocean Suite': 370,
  Penthouse: 590,
}

export function HotelOverview() {
  const [bookings, setBookings] = useState<HotelBookingRow[]>(
    INITIAL_HOTEL_BOOKINGS
  )
  const [campaignPeriod, setCampaignPeriod] = useState<
    'week' | 'month' | 'year'
  >('month')
  const [revenuePeriod, setRevenuePeriod] = useState<'D' | 'W' | 'M' | 'Y'>('M')
  const [query, setQuery] = useState('')
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})

  const [open, setOpen] = useState(false)
  const [guest, setGuest] = useState('')
  const [roomType, setRoomType] =
    useState<HotelBookingRow['roomType']>('Deluxe King')
  const [roomNumber, setRoomNumber] = useState('210')
  const [checkInDate, setCheckInDate] = useState('2026-12-16')
  const [nightsInput, setNightsInput] = useState('2')
  const [bookingError, setBookingError] = useState('')
  const bookingSeqRef = useRef(915)

  const checkedInLive = bookings.filter((b) => b.status === 'checked-in').length
  const totalCheckIns = 30 + checkedInLive
  const totalRoomRevenue = useMemo(
    () => bookings.reduce((acc, b) => acc + b.total, 0),
    [bookings]
  )

  const columns = useMemo<ColumnDef<HotelBookingRow>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(!!value)
            }
            aria-label='Select all bookings'
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label={`Select booking ${row.original.id}`}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'id',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Booking ID' />
        ),
        cell: ({ row }) => (
          <span className='font-medium'>{row.original.id}</span>
        ),
      },
      {
        accessorKey: 'guest',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Guest Name' />
        ),
      },
      {
        accessorKey: 'roomType',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Room Type' />
        ),
        filterFn: (row, id, val: string[]) =>
          !val?.length || val.includes(String(row.getValue(id))),
      },
      {
        accessorKey: 'roomNumber',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Room #' />
        ),
        cell: ({ row }) => (
          <Badge variant='outline'>#{row.original.roomNumber}</Badge>
        ),
      },
      {
        accessorKey: 'nights',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Duration' />
        ),
        cell: ({ row }) => (
          <span className='tabular-nums'>
            {row.original.nights} night{row.original.nights > 1 ? 's' : ''}
          </span>
        ),
      },
      {
        id: 'stayDates',
        accessorKey: 'checkIn',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Check-In & Check-Out' />
        ),
        cell: ({ row }) => (
          <span className='text-xs tabular-nums'>
            {row.original.checkIn} → {row.original.checkOut}
          </span>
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
            tone={getHotelStatusTone(row.original.status)}
          />
        ),
        filterFn: (row, id, val: string[]) =>
          !val?.length || val.includes(String(row.getValue(id))),
      },
      {
        accessorKey: 'total',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Total' />
        ),
        cell: ({ row }) => (
          <span className='font-semibold tabular-nums'>
            ${row.original.total.toLocaleString('en-US')}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Action',
        cell: ({ row }) => (
          <Button
            type='button'
            size='sm'
            variant='outline'
            disabled={row.original.status === 'checked-in'}
            onClick={() => {
              setBookings((prev) =>
                prev.map((b) =>
                  b.id === row.original.id ? { ...b, status: 'checked-in' } : b
                )
              )
              toast.success(`Checked in ${row.original.guest}.`)
            }}
          >
            Check in
          </Button>
        ),
      },
    ],
    []
  )

  const table = useReactTable({
    data: bookings,
    columns,
    state: {
      globalFilter: query,
      columnFilters,
      sorting,
      rowSelection,
    },
    enableRowSelection: true,
    onGlobalFilterChange: setQuery,
    onColumnFiltersChange: setColumnFilters,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    globalFilterFn: (row, _columnId, filterValue) => {
      const q = String(filterValue ?? '').toLowerCase()
      if (!q) return true
      const b = row.original
      return `${b.id} ${b.guest} ${b.roomType} ${b.roomNumber}`
        .toLowerCase()
        .includes(q)
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 6 } },
  })

  const filteredRows = table.getFilteredRowModel().rows.map((r) => r.original)

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Hotel Hospitality'
          description='Occupancy performance, campaign velocity, ADR analytics, and front-desk reservations.'
          actions={
            <div className='flex flex-wrap gap-2'>
              <Button
                type='button'
                variant='outline'
                className='h-9 gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-hotel-bookings.csv',
                    [
                      'id',
                      'guest',
                      'roomType',
                      'roomNumber',
                      'checkIn',
                      'checkOut',
                      'nights',
                      'status',
                      'total',
                    ],
                    filteredRows.map((b) => [
                      b.id,
                      b.guest,
                      b.roomType,
                      b.roomNumber,
                      b.checkIn,
                      b.checkOut,
                      b.nights,
                      b.status,
                      b.total,
                    ])
                  )
                  toast.success(
                    `Exported ${filteredRows.length} hotel reservations (CSV).`
                  )
                }}
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
              <Button asChild variant='outline' className='h-9'>
                <Link to='/dashboards/hotel/bookings'>Timeline</Link>
              </Button>
              <Button
                type='button'
                onClick={() => {
                  setBookingError('')
                  setOpen(true)
                }}
                className='h-9 gap-1.5'
              >
                <Plus className='size-4' aria-hidden='true' />
                Add booking
              </Button>
            </div>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Room Occupancy'
            value='86.4%'
            delta='+5.2 pts vs last month'
            deltaTone='positive'
            icon={<BedDouble className='size-4' />}
          />
          <KpiCard
            title='Average Daily Rate'
            value='$264'
            delta={`$${totalRoomRevenue.toLocaleString('en-US')} active ledger`}
            deltaTone='positive'
            icon={<DollarSign className='size-4' />}
          />
          <KpiCard
            title='RevPAR'
            value='$228'
            delta='+9.4% year over year'
            deltaTone='positive'
            icon={<TrendingUp className='size-4' />}
          />
          <KpiCard
            title='Check-ins Today'
            value={String(totalCheckIns)}
            delta={`${checkedInLive} checked in on desk`}
            deltaTone='neutral'
            icon={<CalendarCheck className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-6'>
            <ChartCard
              title='Campaign Overview'
              description='Direct booking campaigns and inbound leads'
              caption='Area chart showing hotel marketing campaign attribution across Week, Month, and Year views'
              action={
                <Tabs
                  value={campaignPeriod}
                  onValueChange={(v) =>
                    setCampaignPeriod(v as 'week' | 'month' | 'year')
                  }
                >
                  <TabsList className='h-7'>
                    <TabsTrigger value='week' className='px-2 text-xs'>
                      Week
                    </TabsTrigger>
                    <TabsTrigger value='month' className='px-2 text-xs'>
                      Month
                    </TabsTrigger>
                    <TabsTrigger value='year' className='px-2 text-xs'>
                      Year
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              }
            >
              <ResponsiveContainer width='100%' height={220}>
                <AreaChart data={HOTEL_CAMPAIGN_SERIES[campaignPeriod]}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='label'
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
                    tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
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
                    dataKey='campaign'
                    name='Campaign Revenue'
                    stroke='var(--chart-2)'
                    fill='var(--chart-2)'
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-6'>
            <ChartCard
              title='Revenue'
              description='Room & hospitality gross revenue by timeframe'
              caption='Bar chart comparing hotel room revenue across Day, Week, Month, and Year periods'
              action={
                <Tabs
                  value={revenuePeriod}
                  onValueChange={(v) =>
                    setRevenuePeriod(v as 'D' | 'W' | 'M' | 'Y')
                  }
                >
                  <TabsList className='h-7'>
                    <TabsTrigger value='D' className='px-2 text-xs'>
                      D
                    </TabsTrigger>
                    <TabsTrigger value='W' className='px-2 text-xs'>
                      W
                    </TabsTrigger>
                    <TabsTrigger value='M' className='px-2 text-xs'>
                      M
                    </TabsTrigger>
                    <TabsTrigger value='Y' className='px-2 text-xs'>
                      Y
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              }
            >
              <ResponsiveContainer width='100%' height={220}>
                <BarChart data={HOTEL_REVENUE_BY_PERIOD[revenuePeriod]}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='label'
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
                    tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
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
                    dataKey='revenue'
                    name='Room Revenue'
                    fill='var(--primary)'
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-4'>
            <ChartCard
              title='Reservations by Channel'
              description='Direct vs OTA partner bookings'
              caption='Donut chart showing reservation shares by booking channel'
            >
              <div className='flex flex-col items-center gap-4 sm:flex-row'>
                <div className='h-[180px] w-full max-w-[180px]'>
                  <ResponsiveContainer width='100%' height={180}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={HOTEL_RESERVATION_CHANNELS}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={46}
                        outerRadius={70}
                        paddingAngle={3}
                      >
                        {HOTEL_RESERVATION_CHANNELS.map((c) => (
                          <Cell key={c.name} fill={c.fill} />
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
                  {HOTEL_RESERVATION_CHANNELS.map((c) => (
                    <li
                      key={c.name}
                      className='flex items-center justify-between gap-2'
                    >
                      <span className='flex items-center gap-2 text-muted-foreground'>
                        <span
                          className='size-2.5 rounded-full'
                          style={{ backgroundColor: c.fill }}
                          aria-hidden='true'
                        />
                        {c.name}
                      </span>
                      <span className='font-medium tabular-nums'>
                        {c.value}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>
          </div>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Bookings
              </CardTitle>
              <Badge variant='secondary'>{bookings.length} reservations</Badge>
            </CardHeader>
            <CardContent className='space-y-3 text-xs'>
              <div className='space-y-1'>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground'>
                    Confirmed & Occupied
                  </span>
                  <span className='font-semibold tabular-nums'>86.4%</span>
                </div>
                <Progress value={86.4} className='h-1.5' />
              </div>
              <div className='grid grid-cols-2 gap-2.5'>
                <div className='rounded-md border p-2.5'>
                  <span className='text-muted-foreground'>Pending Desk</span>
                  <div className='mt-0.5 text-base font-bold tabular-nums'>
                    {bookings.filter((b) => b.status === 'pending').length}
                  </div>
                </div>
                <div className='rounded-md border p-2.5'>
                  <span className='text-muted-foreground'>Rooms Ready</span>
                  <div className='mt-0.5 text-base font-bold tabular-nums'>
                    18
                  </div>
                </div>
              </div>
              <Button asChild variant='outline' size='sm' className='w-full'>
                <Link to='/dashboards/hotel/bookings'>Open room timeline</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Recent activities
              </CardTitle>
              <Button asChild variant='ghost' size='sm' className='h-7 text-xs'>
                <Link to='/dashboards/hotel/bookings'>View all</Link>
              </Button>
            </CardHeader>
            <CardContent className='space-y-2 text-xs'>
              {HOTEL_RECENT_ACTIVITIES.map((act) => (
                <div key={act.id} className='rounded-md border p-2.5'>
                  <div className='font-medium'>{act.title}</div>
                  <div className='text-muted-foreground'>{act.meta}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
            <CardTitle className='text-base font-semibold'>
              Booking List
            </CardTitle>
            <div className='flex flex-wrap items-center gap-2'>
              <DataTableFacetedFilter
                column={table.getColumn('status')}
                title='Status'
                options={[
                  { label: 'Checked in', value: 'checked-in' },
                  { label: 'Confirmed', value: 'confirmed' },
                  { label: 'Pending', value: 'pending' },
                  { label: 'Checked out', value: 'checked-out' },
                ]}
              />
              <DataTableFacetedFilter
                column={table.getColumn('roomType')}
                title='Room Type'
                options={[
                  { label: 'Ocean Suite', value: 'Ocean Suite' },
                  { label: 'Deluxe King', value: 'Deluxe King' },
                  { label: 'Junior Suite', value: 'Junior Suite' },
                  { label: 'Courtyard Twin', value: 'Courtyard Twin' },
                  { label: 'Penthouse', value: 'Penthouse' },
                ]}
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search guest or room...'
                aria-label='Filter hotel bookings'
                className='h-8 w-52'
              />
            </div>
          </CardHeader>
          <CardContent className='space-y-4 px-0'>
            {table.getFilteredRowModel().rows.length === 0 ? (
              <div className='px-6 pb-4'>
                <DataState
                  variant='filtered-empty'
                  title='No matching bookings'
                  description='Reset filters to inspect front-desk reservations.'
                  actionLabel='Reset filters'
                  onAction={() => {
                    setColumnFilters([])
                    setQuery('')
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
                        <TableRow
                          key={row.original.id}
                          data-state={row.getIsSelected() && 'selected'}
                        >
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

        <DataTableBulkActions table={table} entityName='booking'>
          <Button
            type='button'
            size='sm'
            variant='outline'
            className='gap-1.5'
            onClick={() => {
              const selectedIds = new Set(
                table
                  .getFilteredSelectedRowModel()
                  .rows.map((r) => r.original.id)
              )
              setBookings((prev) =>
                prev.map((row) =>
                  selectedIds.has(row.id)
                    ? { ...row, status: 'checked-in' }
                    : row
                )
              )
              table.resetRowSelection()
              toast.success(
                `Checked in ${selectedIds.size} selected reservation(s).`
              )
            }}
          >
            <Check className='size-3.5' />
            Check in selected
          </Button>
          <Button
            type='button'
            size='sm'
            variant='outline'
            className='gap-1.5'
            onClick={() => {
              const selected = table
                .getFilteredSelectedRowModel()
                .rows.map((r) => r.original)
              downloadCsv(
                'volum-hotel-selected.csv',
                ['id', 'guest', 'roomType', 'roomNumber', 'status', 'total'],
                selected.map((b) => [
                  b.id,
                  b.guest,
                  b.roomType,
                  b.roomNumber,
                  b.status,
                  b.total,
                ])
              )
              toast.success(`Exported ${selected.length} selected bookings.`)
            }}
          >
            <Download className='size-3.5' />
            Export selected
          </Button>
        </DataTableBulkActions>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New room reservation (Demo)</DialogTitle>
              <DialogDescription className='sr-only'>
                Add a demo guest booking to the hotel arrival schedule.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='hotel-guest'>Guest name</Label>
                <Input
                  id='hotel-guest'
                  value={guest}
                  onChange={(e) => {
                    setGuest(e.target.value)
                    setBookingError('')
                  }}
                  placeholder='Elena Rostova'
                />
              </div>
              <div className='grid grid-cols-2 gap-3'>
                <div className='space-y-1.5'>
                  <Label>Room type</Label>
                  <Select
                    value={roomType}
                    onValueChange={(v) =>
                      setRoomType(v as HotelBookingRow['roomType'])
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='Deluxe King'>Deluxe King</SelectItem>
                      <SelectItem value='Ocean Suite'>Ocean Suite</SelectItem>
                      <SelectItem value='Junior Suite'>Junior Suite</SelectItem>
                      <SelectItem value='Courtyard Twin'>
                        Courtyard Twin
                      </SelectItem>
                      <SelectItem value='Penthouse'>Penthouse</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='hotel-room'>Room number</Label>
                  <Input
                    id='hotel-room'
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                  />
                </div>
              </div>
              <div className='grid grid-cols-2 gap-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='hotel-checkin'>Check-in date</Label>
                  <Input
                    id='hotel-checkin'
                    type='date'
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='hotel-nights'>Nights</Label>
                  <Input
                    id='hotel-nights'
                    type='number'
                    min={1}
                    max={30}
                    value={nightsInput}
                    onChange={(e) => {
                      setNightsInput(e.target.value)
                      setBookingError('')
                    }}
                  />
                </div>
              </div>
              {bookingError && (
                <p className='text-xs font-medium text-destructive'>
                  {bookingError}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type='button'
                onClick={() => {
                  if (!guest.trim()) {
                    setBookingError('Guest name is required.')
                    return
                  }
                  const nights = Math.max(1, Number(nightsInput) || 1)
                  const checkOut = format(
                    addDays(parseISO(checkInDate || '2026-12-16'), nights),
                    'yyyy-MM-dd'
                  )
                  const total = ROOM_RATES[roomType] * nights
                  const nextId = `HTL-${bookingSeqRef.current}`
                  bookingSeqRef.current += 1
                  setBookings((prev) => [
                    {
                      id: nextId,
                      guest: guest.trim(),
                      roomType,
                      roomNumber: roomNumber.trim() || '210',
                      checkIn: checkInDate || '2026-12-16',
                      checkOut,
                      nights,
                      total,
                      status: 'confirmed',
                    },
                    ...prev,
                  ])
                  setGuest('')
                  setOpen(false)
                  toast.success(`Created reservation ${nextId} (demo).`)
                }}
              >
                Confirm booking
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}

export function HotelBookings() {
  const [rooms, setRooms] = useState(HOTEL_ROOM_SLOTS)
  const [bookingDate, setBookingDate] = useState('2026-12-15')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [roomSearch, setRoomSearch] = useState('')
  const [selectedSlot, setSelectedSlot] = useState<{
    roomIdx: number
    slotIdx: number
  } | null>(null)
  const [guestLabel, setGuestLabel] = useState('')
  const [slotError, setSlotError] = useState('')

  const visibleRooms = useMemo(() => {
    const q = roomSearch.trim().toLowerCase()
    if (!q) return rooms
    return rooms.filter((r) => r.room.toLowerCase().includes(q))
  }, [rooms, roomSearch])

  const openSlotEditor = (roomIdx: number, slotIdx: number) => {
    const existing = rooms[roomIdx]?.slots[slotIdx] ?? 'Available'
    setSelectedSlot({ roomIdx, slotIdx })
    setGuestLabel(existing === 'Available' ? '' : existing)
    setSlotError('')
  }

  const closeSlotEditor = () => {
    setSelectedSlot(null)
    setGuestLabel('')
    setSlotError('')
  }

  const handleBookSlot = () => {
    if (!selectedSlot) return
    if (!guestLabel.trim()) {
      setSlotError('Enter a guest name or status label before saving.')
      return
    }
    setRooms((prev) =>
      prev.map((row, rIdx) =>
        rIdx === selectedSlot.roomIdx
          ? {
              ...row,
              slots: row.slots.map((s, sIdx) =>
                sIdx === selectedSlot.slotIdx
                  ? `${guestLabel.trim()} (Booked)`
                  : s
              ),
            }
          : row
      )
    )
    toast.success(`Updated slot on ${bookingDate} (demo).`)
    closeSlotEditor()
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Bookings Timeline'
          description={`Managing room schedule for ${bookingDate} across Rooms 1–7.`}
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <Input
                type='date'
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                aria-label='Schedule date'
                className='h-9 w-40'
              />
              <Input
                value={roomSearch}
                onChange={(e) => setRoomSearch(e.target.value)}
                placeholder='Filter rooms...'
                aria-label='Filter hotel rooms'
                className='h-9 w-44'
              />
              <div className='flex items-center gap-1'>
                <Button
                  type='button'
                  size='icon'
                  variant={view === 'grid' ? 'default' : 'outline'}
                  aria-label='Schedule grid view'
                  onClick={() => setView('grid')}
                >
                  <LayoutGrid className='size-4' aria-hidden='true' />
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant={view === 'list' ? 'default' : 'outline'}
                  aria-label='List view'
                  onClick={() => setView('list')}
                >
                  <List className='size-4' aria-hidden='true' />
                </Button>
              </div>
              <Button
                type='button'
                size='sm'
                className='gap-1.5'
                onClick={() => openSlotEditor(0, 0)}
              >
                <Plus className='size-4' aria-hidden='true' />
                Add booking
              </Button>
            </div>
          }
        />

        {visibleRooms.length === 0 ? (
          <DataState
            variant='filtered-empty'
            title='No matching hotel rooms'
            description='Reset room filter to inspect all hourly slots.'
            actionLabel='Reset filter'
            onAction={() => setRoomSearch('')}
          />
        ) : view === 'grid' ? (
          <Card className='min-w-0 shadow-none'>
            <CardContent className='px-0 pt-4'>
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='w-56 ps-6'>Room</TableHead>
                      {SLOT_HOURS.map((hr) => (
                        <TableHead key={hr} className='min-w-36'>
                          {hr}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleRooms.map((row) => {
                      const roomIdx = rooms.findIndex(
                        (r) => r.room === row.room
                      )
                      return (
                        <TableRow key={row.room}>
                          <TableCell className='ps-6 font-medium'>
                            {row.room}
                          </TableCell>
                          {row.slots.map((slot, slotIdx) => {
                            const isFree = slot === 'Available'
                            return (
                              <TableCell key={`${row.room}-${slotIdx}`}>
                                <button
                                  type='button'
                                  onClick={() =>
                                    openSlotEditor(roomIdx, slotIdx)
                                  }
                                  className={cn(
                                    'w-full rounded-md border px-2.5 py-2 text-start text-xs font-medium transition-colors',
                                    isFree
                                      ? 'border-dashed text-muted-foreground hover:border-primary hover:text-primary'
                                      : 'border-primary/30 bg-primary/10'
                                  )}
                                >
                                  {slot}
                                </button>
                              </TableCell>
                            )
                          })}
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className='grid gap-3 md:grid-cols-2'>
            {visibleRooms.map((row) => {
              const roomIdx = rooms.findIndex((r) => r.room === row.room)
              return (
                <Card key={row.room} className='shadow-none'>
                  <CardHeader className='pb-2'>
                    <CardTitle className='text-sm font-semibold'>
                      {row.room}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='grid grid-cols-2 gap-2 text-xs'>
                    {row.slots.map((s, slotIdx) => (
                      <button
                        key={`${row.room}-${slotIdx}`}
                        type='button'
                        onClick={() => openSlotEditor(roomIdx, slotIdx)}
                        className={cn(
                          'rounded-md border p-2 text-start transition-colors hover:border-primary',
                          s === 'Available'
                            ? 'border-dashed text-muted-foreground'
                            : 'bg-primary/5'
                        )}
                      >
                        <span className='text-muted-foreground'>
                          {SLOT_HOURS[slotIdx]}:
                        </span>{' '}
                        <span className='font-medium'>{s}</span>
                      </button>
                    ))}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        <Dialog
          open={Boolean(selectedSlot)}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) closeSlotEditor()
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedSlot
                  ? `${rooms[selectedSlot.roomIdx].room} · ${SLOT_HOURS[selectedSlot.slotIdx]}`
                  : 'Book room slot'}
              </DialogTitle>
              <DialogDescription className='sr-only'>
                Assign a guest or room status to the selected hourly window.
              </DialogDescription>
            </DialogHeader>
            {selectedSlot && (
              <div className='space-y-3'>
                <div className='grid grid-cols-2 gap-3'>
                  <div className='space-y-1'>
                    <Label className='text-xs'>Room</Label>
                    <Select
                      value={String(selectedSlot.roomIdx)}
                      onValueChange={(v) =>
                        openSlotEditor(Number(v), selectedSlot.slotIdx)
                      }
                    >
                      <SelectTrigger aria-label='Select timeline room'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {rooms.map((r, idx) => (
                          <SelectItem key={r.room} value={String(idx)}>
                            {r.room}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='space-y-1'>
                    <Label className='text-xs'>Time slot</Label>
                    <Select
                      value={String(selectedSlot.slotIdx)}
                      onValueChange={(v) =>
                        openSlotEditor(selectedSlot.roomIdx, Number(v))
                      }
                    >
                      <SelectTrigger aria-label='Select timeline hour'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SLOT_HOURS.map((hr, idx) => (
                          <SelectItem key={hr} value={String(idx)}>
                            {hr}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='slot-guest-name'>Assign guest / status</Label>
                  <Input
                    id='slot-guest-name'
                    value={guestLabel}
                    onChange={(e) => {
                      setGuestLabel(e.target.value)
                      setSlotError('')
                    }}
                    placeholder='Enter guest surname...'
                  />
                </div>
                {slotError && (
                  <p className='text-xs font-medium text-destructive'>
                    {slotError}
                  </p>
                )}
              </div>
            )}
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => {
                  if (!selectedSlot) return
                  setRooms((prev) =>
                    prev.map((row, rIdx) =>
                      rIdx === selectedSlot.roomIdx
                        ? {
                            ...row,
                            slots: row.slots.map((s, sIdx) =>
                              sIdx === selectedSlot.slotIdx ? 'Available' : s
                            ),
                          }
                        : row
                    )
                  )
                  closeSlotEditor()
                  toast.info('Cleared slot to Available.')
                }}
              >
                Clear slot
              </Button>
              <Button type='button' onClick={handleBookSlot}>
                Save slot
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
