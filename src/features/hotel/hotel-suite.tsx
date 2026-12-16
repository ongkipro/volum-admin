import { useMemo, useRef, useState } from 'react'
import { addDays, format, isValid, parseISO, subDays } from 'date-fns'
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
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Download,
  FileText,
  Info,
  LayoutGrid,
  List,
  LogOut,
  MoreHorizontal,
  Plus,
  Search,
  SlidersHorizontal,
  Users,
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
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
import {
  StatusBadge,
  type StatusTone,
} from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableBulkActions,
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  HOTEL_CAMPAIGN_SERIES,
  HOTEL_CHANNEL_SPLIT,
  HOTEL_RECENT_ACTIVITIES,
  HOTEL_RESERVATION_SUMMARY,
  HOTEL_REVENUE_SERIES,
  HOTEL_ROOM_SLOTS,
  type HotelBookingRow,
  INITIAL_HOTEL_BOOKINGS,
  SLOT_HOURS,
  formatHotelDate,
} from './hotel-data'

const HOTEL_STATUS_BADGE: Record<
  HotelBookingRow['status'],
  { label: string; tone: StatusTone }
> = {
  'checked-in': { label: 'Checked-In', tone: 'success' },
  confirmed: { label: 'Confirmed', tone: 'processing' },
  pending: { label: 'Pending', tone: 'warning' },
  'checked-out': { label: 'Checked-Out', tone: 'neutral' },
}

const ROOM_TYPE_DOT: Record<HotelBookingRow['roomType'], string> = {
  'Deluxe King': 'bg-violet-500',
  'Ocean Suite': 'bg-sky-500',
  'Junior Suite': 'bg-amber-500',
  'Courtyard Twin': 'bg-emerald-500',
  Penthouse: 'bg-rose-500',
}

const ROOM_RATES: Record<HotelBookingRow['roomType'], number> = {
  'Courtyard Twin': 210,
  'Deluxe King': 260,
  'Junior Suite': 280,
  'Ocean Suite': 370,
  Penthouse: 590,
}

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
  fontSize: '12px',
}

const SLOT_CARD_STYLES = [
  'border-sky-500/25 border-s-sky-500 bg-sky-500/10 hover:bg-sky-500/15',
  'border-amber-500/25 border-s-amber-500 bg-amber-500/10 hover:bg-amber-500/15',
  'border-emerald-500/25 border-s-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/15',
]

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
}

export function HotelOverview() {
  const [bookings, setBookings] = useState<HotelBookingRow[]>(
    INITIAL_HOTEL_BOOKINGS
  )
  const [campaignPeriod, setCampaignPeriod] = useState<
    'week' | 'month' | 'year'
  >('week')
  const [revenuePeriod, setRevenuePeriod] = useState<'week' | 'month' | 'year'>(
    'week'
  )
  const [channelPeriod, setChannelPeriod] = useState<'D' | 'W' | 'M' | 'Y'>('M')
  const [query, setQuery] = useState('')
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})

  const [open, setOpen] = useState(false)
  const [guest, setGuest] = useState('')
  const [roomType, setRoomType] =
    useState<HotelBookingRow['roomType']>('Deluxe King')
  const [roomNumber, setRoomNumber] = useState('Room 210')
  const [checkInDate, setCheckInDate] = useState('2026-12-16')
  const [nightsInput, setNightsInput] = useState('2')
  const [bookingError, setBookingError] = useState('')
  const bookingSeqRef = useRef(915)

  const checkedInLive = bookings.filter((b) => b.status === 'checked-in').length
  const totalCheckIns = 196 + checkedInLive
  const totalRoomRevenue = useMemo(
    () => 658996 + bookings.reduce((acc, b) => acc + b.total, 0),
    [bookings]
  )

  const campaignData = HOTEL_CAMPAIGN_SERIES[campaignPeriod]
  const revenueData = HOTEL_REVENUE_SERIES[revenuePeriod]
  const channelData = HOTEL_CHANNEL_SPLIT[channelPeriod]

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
          <span className='font-medium text-muted-foreground tabular-nums'>
            {row.original.id}
          </span>
        ),
      },
      {
        accessorKey: 'guest',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Guest Name' />
        ),
        cell: ({ row }) => (
          <span className='font-medium'>{row.original.guest}</span>
        ),
      },
      {
        accessorKey: 'roomType',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Room Type' />
        ),
        cell: ({ row }) => (
          <span className='inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap'>
            <span
              className={cn(
                'size-1.5 shrink-0 rounded-full',
                ROOM_TYPE_DOT[row.original.roomType]
              )}
              aria-hidden='true'
            />
            {row.original.roomType}
          </span>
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
          <span className='font-medium tabular-nums'>
            {row.original.roomNumber.replace(/^Room\s+/i, '')}
          </span>
        ),
      },
      {
        accessorKey: 'nights',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Nights' />
        ),
        cell: ({ row }) => (
          <span className='tabular-nums'>{row.original.nights}n</span>
        ),
      },
      {
        id: 'stayDates',
        accessorKey: 'checkIn',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Stay Dates' />
        ),
        cell: ({ row }) => (
          <span className='text-xs text-nowrap text-muted-foreground tabular-nums'>
            {formatHotelDate(row.original.checkIn).replace(/,\s*\d{4}$/, '')} -{' '}
            {formatHotelDate(row.original.checkOut).replace(/,\s*\d{4}$/, '')}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => {
          const badge = HOTEL_STATUS_BADGE[row.original.status]
          return <StatusBadge label={badge.label} tone={badge.tone} />
        },
        filterFn: (row, id, val: string[]) =>
          !val?.length || val.includes(String(row.getValue(id))),
      },
      {
        id: 'actions',
        header: 'Action',
        cell: ({ row }) => (
          <Button
            type='button'
            size='sm'
            variant='outline'
            className='h-8 px-2.5 text-xs'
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

  // eslint-disable-next-line react-hooks/incompatible-library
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

  const selectedStatuses =
    (table.getColumn('status')?.getFilterValue() as
      | HotelBookingRow['status'][]
      | undefined) ?? []
  const selectedRooms =
    (table.getColumn('roomType')?.getFilterValue() as
      | HotelBookingRow['roomType'][]
      | undefined) ?? []
  const activeFilterCount = selectedStatuses.length + selectedRooms.length

  const toggleFacet = <T extends string>(
    colId: string,
    curr: T[],
    value: T
  ) => {
    const next = curr.includes(value)
      ? curr.filter((x) => x !== value)
      : [...curr, value]
    table.getColumn(colId)?.setFilterValue(next.length ? next : undefined)
  }

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <h1 className='text-xl font-bold tracking-tight sm:text-2xl'>
            Hotel Management
          </h1>
          <div className='flex flex-wrap items-center gap-2'>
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
              <FileText className='size-4' aria-hidden='true' />
              <span>Reports</span>
            </Button>
            <Button asChild variant='outline' className='h-9 gap-1.5'>
              <Link to='/dashboards/hotel/bookings'>
                <CalendarCheck className='size-4' aria-hidden='true' />
                <span>Timeline</span>
              </Link>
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
              <span>Add booking</span>
            </Button>
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <Card className='gap-3 py-5 shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-0'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Check-ins today
              </CardTitle>
              <Clock
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-1.5'>
              <div className='text-2xl font-bold tracking-tight tabular-nums'>
                {totalCheckIns}
              </div>
              <p className='text-xs text-muted-foreground'>
                <span className='font-medium text-emerald-600 tabular-nums dark:text-emerald-400'>
                  +8.2%
                </span>{' '}
                of 1,000 rooms
              </p>
            </CardContent>
          </Card>

          <Card className='gap-3 py-5 shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-0'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Check-outs today
              </CardTitle>
              <LogOut
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-1.5'>
              <div className='text-2xl font-bold tracking-tight tabular-nums'>
                34
              </div>
              <p className='text-xs text-muted-foreground'>
                <span className='font-medium text-rose-600 tabular-nums dark:text-rose-400'>
                  -3.1%
                </span>{' '}
                of 520 bookings
              </p>
            </CardContent>
          </Card>

          <Card className='gap-3 py-5 shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-0'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Total guests
              </CardTitle>
              <Users
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-1.5'>
              <div className='text-2xl font-bold tracking-tight tabular-nums'>
                3,432
              </div>
              <p className='text-xs text-muted-foreground'>
                <span className='font-medium text-emerald-600 tabular-nums dark:text-emerald-400'>
                  +12.4%
                </span>{' '}
                vs last month
              </p>
            </CardContent>
          </Card>

          <Card className='gap-3 py-5 shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-0'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Total revenue
              </CardTitle>
              <DollarSign
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-1.5'>
              <div className='text-2xl font-bold tracking-tight tabular-nums'>
                ${totalRoomRevenue.toLocaleString('en-US')}
              </div>
              <p className='text-xs text-muted-foreground'>
                <span className='font-medium text-emerald-600 tabular-nums dark:text-emerald-400'>
                  +5.6%
                </span>{' '}
                vs last month
              </p>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='flex min-w-0 flex-col justify-between shadow-none lg:col-span-5'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Reservations
              </CardTitle>
              <CardDescription className='text-xs'>
                Status of this week&apos;s bookings
              </CardDescription>
            </CardHeader>
            <CardContent className='flex flex-1 flex-col justify-between gap-4'>
              <div className='flex flex-col items-center gap-5 sm:flex-row'>
                <figure
                  aria-label='Donut chart showing weekly reservation status distribution'
                  className='relative h-[160px] w-[160px] shrink-0'
                >
                  <ResponsiveContainer width='100%' height={160}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={HOTEL_RESERVATION_SUMMARY.items}
                        dataKey='count'
                        nameKey='name'
                        innerRadius={52}
                        outerRadius={72}
                        paddingAngle={2}
                        stroke='var(--card)'
                        strokeWidth={2}
                      >
                        {HOTEL_RESERVATION_SUMMARY.items.map((item) => (
                          <Cell key={item.name} fill={item.fill} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center'>
                    <span className='text-xs text-muted-foreground'>Total</span>
                    <span className='text-xl font-bold tracking-tight tabular-nums'>
                      {HOTEL_RESERVATION_SUMMARY.total}
                    </span>
                  </div>
                  <figcaption className='sr-only'>
                    Total weekly bookings split by Confirmed, Checked in, and
                    Checked out.
                  </figcaption>
                </figure>

                <ul className='w-full space-y-3 text-sm'>
                  {HOTEL_RESERVATION_SUMMARY.items.map((item) => (
                    <li
                      key={item.name}
                      className='flex items-center justify-between gap-3'
                    >
                      <span className='flex items-center gap-2 text-muted-foreground'>
                        <span
                          className={cn(
                            'size-2 shrink-0 rounded-full',
                            item.swatchClass
                          )}
                          aria-hidden='true'
                        />
                        <span>{item.name}</span>
                      </span>
                      <span className='flex items-center gap-3 tabular-nums'>
                        <strong className='font-semibold'>{item.count}</strong>
                        <span className='w-9 text-end text-xs text-muted-foreground'>
                          {item.percent}%
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className='flex items-center justify-between border-t pt-4 text-sm'>
                <span className='text-muted-foreground'>
                  Total sales this week
                </span>
                <span className='text-lg font-bold tracking-tight tabular-nums'>
                  {HOTEL_RESERVATION_SUMMARY.weeklySales}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-7'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0'>
              <div className='space-y-1'>
                <CardTitle className='text-base font-semibold'>
                  Campaign Overview
                </CardTitle>
                <CardDescription className='text-xs'>
                  Visits and bookings from active campaigns
                </CardDescription>
              </div>
              <div className='flex items-center gap-2'>
                <Select
                  value={campaignPeriod}
                  onValueChange={(v) =>
                    setCampaignPeriod(v as 'week' | 'month' | 'year')
                  }
                >
                  <SelectTrigger
                    aria-label='Campaign timeframe'
                    className='h-8 w-32 text-xs'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='week'>This Week</SelectItem>
                    <SelectItem value='month'>This Month</SelectItem>
                    <SelectItem value='year'>This Year</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type='button'
                  size='icon'
                  variant='outline'
                  aria-label='Export campaign overview'
                  className='size-8'
                  onClick={() => {
                    downloadCsv(
                      `volum-hotel-campaign-${campaignPeriod}.csv`,
                      ['period', 'visited', 'booked'],
                      campaignData.points.map((pt) => [
                        pt.label,
                        pt.visited,
                        pt.booked,
                      ])
                    )
                    toast.success('Exported campaign performance (CSV).')
                  }}
                >
                  <Download className='size-4' aria-hidden='true' />
                </Button>
              </div>
            </CardHeader>

            <CardContent className='space-y-4'>
              <div className='flex flex-wrap items-end justify-between gap-3'>
                <div className='flex items-center gap-6'>
                  <div className='space-y-0.5'>
                    <p className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                      <span
                        className='size-2 rounded-full bg-foreground'
                        aria-hidden='true'
                      />
                      Visited
                    </p>
                    <p className='text-2xl font-bold tracking-tight tabular-nums'>
                      {campaignData.totalVisited.toLocaleString('en-US')}
                    </p>
                  </div>
                  <div className='space-y-0.5'>
                    <p className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                      <span
                        className='size-2 rounded-full bg-emerald-500'
                        aria-hidden='true'
                      />
                      Booked
                    </p>
                    <p className='text-2xl font-bold tracking-tight tabular-nums'>
                      {campaignData.totalBooked.toLocaleString('en-US')}
                    </p>
                  </div>
                </div>
                <p className='text-xs text-muted-foreground'>
                  <span className='font-medium text-emerald-600 tabular-nums dark:text-emerald-400'>
                    {campaignData.delta}
                  </span>{' '}
                  vs previous period
                </p>
              </div>

              <figure aria-label='Area chart comparing campaign visits and completed bookings'>
                <ResponsiveContainer width='100%' height={185}>
                  <AreaChart
                    data={campaignData.points}
                    margin={{ top: 8, right: 6, left: 6, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id='hotelCampVisited'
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
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Area
                      isAnimationActive={false}
                      type='monotone'
                      dataKey='visited'
                      name='Visited'
                      stroke='var(--foreground)'
                      fill='url(#hotelCampVisited)'
                      strokeWidth={2}
                    />
                    <Area
                      isAnimationActive={false}
                      type='monotone'
                      dataKey='booked'
                      name='Booked'
                      stroke='#10b981'
                      fillOpacity={0}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
                <figcaption className='sr-only'>
                  Comparison of campaign landing visits and hotel reservations.
                </figcaption>
              </figure>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-2 xl:grid-cols-3'>
          <Card className='min-w-0 shadow-none'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0'>
              <div className='space-y-1'>
                <CardTitle className='text-base font-semibold'>
                  Recent activities
                </CardTitle>
                <CardDescription className='text-xs'>
                  Latest guest requests
                </CardDescription>
              </div>
              <Button
                asChild
                variant='outline'
                size='sm'
                className='h-8 gap-1 text-xs'
              >
                <Link to='/dashboards/hotel/bookings'>
                  View all
                  <ChevronRight className='size-3.5' aria-hidden='true' />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className='divide-y'>
              {HOTEL_RECENT_ACTIVITIES.map((act) => (
                <div
                  key={act.id}
                  className='flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0'
                >
                  <div className='flex min-w-0 items-center gap-3'>
                    <span
                      aria-hidden='true'
                      className='flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground'
                    >
                      {getInitials(act.guest)}
                    </span>
                    <div className='min-w-0'>
                      <p className='truncate text-sm font-medium'>
                        {act.guest}
                      </p>
                      <p className='truncate text-xs text-muted-foreground'>
                        {act.request}
                      </p>
                    </div>
                  </div>
                  <span className='shrink-0 text-xs whitespace-nowrap text-muted-foreground'>
                    {act.timeAgo}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0'>
              <div className='space-y-1'>
                <CardTitle className='text-base font-semibold'>
                  Revenue
                </CardTitle>
                <CardDescription className='text-xs'>
                  Actual vs projected
                </CardDescription>
              </div>
              <Tabs
                value={revenuePeriod}
                onValueChange={(v) =>
                  setRevenuePeriod(v as 'week' | 'month' | 'year')
                }
              >
                <TabsList className='h-8'>
                  <TabsTrigger value='week' className='px-2.5 text-xs'>
                    Week
                  </TabsTrigger>
                  <TabsTrigger value='month' className='px-2.5 text-xs'>
                    Month
                  </TabsTrigger>
                  <TabsTrigger value='year' className='px-2.5 text-xs'>
                    Year
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div>
                <p className='text-2xl font-bold tracking-tight tabular-nums'>
                  {revenueData.total}
                </p>
                <p className='text-xs text-muted-foreground'>
                  <span className='font-medium text-emerald-600 tabular-nums dark:text-emerald-400'>
                    {revenueData.delta}
                  </span>{' '}
                  vs previous period
                </p>
              </div>

              <figure aria-label='Stacked bar chart of actual vs projected room revenue'>
                <ResponsiveContainer width='100%' height={175}>
                  <BarChart
                    data={revenueData.points}
                    margin={{ top: 6, right: 4, left: 4, bottom: 0 }}
                  >
                    <XAxis
                      dataKey='label'
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar
                      isAnimationActive={false}
                      dataKey='actual'
                      name='Actual'
                      stackId='rev'
                      fill='var(--foreground)'
                      radius={[0, 0, 4, 4]}
                    />
                    <Bar
                      isAnimationActive={false}
                      dataKey='projected'
                      name='Projected'
                      stackId='rev'
                      fill='var(--muted-foreground)'
                      fillOpacity={0.25}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
                <figcaption className='sr-only'>
                  Room and hospitality actual vs projected revenue breakdown.
                </figcaption>
              </figure>
            </CardContent>
          </Card>

          <Card className='flex min-w-0 flex-col justify-between shadow-none lg:col-span-2 xl:col-span-1'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0'>
              <div className='space-y-1'>
                <CardTitle className='text-base font-semibold'>
                  Bookings
                </CardTitle>
                <CardDescription className='text-xs'>
                  Online vs offline channels
                </CardDescription>
              </div>
              <Tabs
                value={channelPeriod}
                onValueChange={(v) =>
                  setChannelPeriod(v as 'D' | 'W' | 'M' | 'Y')
                }
              >
                <TabsList className='h-8'>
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
            </CardHeader>
            <CardContent className='flex flex-1 flex-col justify-between gap-4'>
              <div className='space-y-4'>
                <div>
                  <p className='text-2xl font-bold tracking-tight tabular-nums'>
                    {channelData.total}
                  </p>
                  <p className='text-xs text-muted-foreground'>
                    <span className='font-medium text-emerald-600 tabular-nums dark:text-emerald-400'>
                      {channelData.delta}
                    </span>{' '}
                    total bookings vs previous period
                  </p>
                </div>

                <div className='flex h-2.5 overflow-hidden rounded-full bg-muted'>
                  <div
                    className='h-full bg-foreground'
                    style={{ width: `${channelData.onlinePct}%` }}
                  />
                </div>

                <ul className='space-y-2.5 text-sm'>
                  <li className='flex items-center justify-between gap-2'>
                    <span className='flex items-center gap-2 text-muted-foreground'>
                      <span
                        className='size-2 rounded-full bg-foreground'
                        aria-hidden='true'
                      />
                      <span>Online</span>
                    </span>
                    <span className='flex items-center gap-3 tabular-nums'>
                      <strong className='font-semibold'>
                        {channelData.online.toLocaleString('en-US')}
                      </strong>
                      <span className='w-9 text-end text-xs text-muted-foreground'>
                        {channelData.onlinePct}%
                      </span>
                    </span>
                  </li>
                  <li className='flex items-center justify-between gap-2'>
                    <span className='flex items-center gap-2 text-muted-foreground'>
                      <span
                        className='size-2 rounded-full bg-muted-foreground/45'
                        aria-hidden='true'
                      />
                      <span>Offline</span>
                    </span>
                    <span className='flex items-center gap-3 tabular-nums'>
                      <strong className='font-semibold'>
                        {channelData.offline.toLocaleString('en-US')}
                      </strong>
                      <span className='w-9 text-end text-xs text-muted-foreground'>
                        {channelData.offlinePct}%
                      </span>
                    </span>
                  </li>
                </ul>
              </div>

              <div className='flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground'>
                <Info className='size-3.5 shrink-0' aria-hidden='true' />
                <span>Live concierge desk sync enabled across 7 floors.</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className='min-w-0 gap-0 overflow-hidden py-0 shadow-none'>
          <div className='flex flex-wrap items-center justify-between gap-3 px-5 py-4'>
            <div className='space-y-0.5'>
              <CardTitle className='text-base font-semibold'>
                Booking List
              </CardTitle>
              <CardDescription className='text-xs'>
                {filteredRows.length} bookings this month
              </CardDescription>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              <div className='relative w-full sm:w-60'>
                <Search
                  className='pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground'
                  aria-hidden='true'
                />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search guest, ID, room...'
                  aria-label='Filter hotel bookings'
                  className='h-9 w-full ps-8'
                />
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    className='h-9 gap-1.5'
                  >
                    <SlidersHorizontal
                      className='size-3.5'
                      aria-hidden='true'
                    />
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                      <Badge
                        variant='secondary'
                        className='rounded-full px-1.5 py-0 text-xs tabular-nums'
                      >
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align='end' className='w-72 space-y-4 p-4'>
                  <div className='space-y-1.5'>
                    <p className='text-xs font-medium text-muted-foreground'>
                      Status
                    </p>
                    <div className='flex flex-wrap gap-1.5'>
                      {(
                        [
                          'checked-in',
                          'confirmed',
                          'pending',
                          'checked-out',
                        ] as const
                      ).map((statusVal) => {
                        const active = selectedStatuses.includes(statusVal)
                        return (
                          <Button
                            key={statusVal}
                            type='button'
                            size='sm'
                            variant={active ? 'default' : 'outline'}
                            className='h-8 gap-1 px-2.5 text-xs'
                            onClick={() =>
                              toggleFacet('status', selectedStatuses, statusVal)
                            }
                          >
                            {active && (
                              <Check className='size-3' aria-hidden='true' />
                            )}
                            {HOTEL_STATUS_BADGE[statusVal].label}
                          </Button>
                        )
                      })}
                    </div>
                  </div>

                  <div className='space-y-1.5'>
                    <p className='text-xs font-medium text-muted-foreground'>
                      Room Type
                    </p>
                    <div className='flex flex-wrap gap-1.5'>
                      {(
                        [
                          'Ocean Suite',
                          'Deluxe King',
                          'Junior Suite',
                          'Courtyard Twin',
                          'Penthouse',
                        ] as const
                      ).map((rt) => {
                        const active = selectedRooms.includes(rt)
                        return (
                          <Button
                            key={rt}
                            type='button'
                            size='sm'
                            variant={active ? 'default' : 'outline'}
                            className='h-8 gap-1 px-2.5 text-xs'
                            onClick={() =>
                              toggleFacet('roomType', selectedRooms, rt)
                            }
                          >
                            {active && (
                              <Check className='size-3' aria-hidden='true' />
                            )}
                            {rt}
                          </Button>
                        )
                      })}
                    </div>
                  </div>

                  {activeFilterCount > 0 && (
                    <Button
                      type='button'
                      size='sm'
                      variant='ghost'
                      className='h-8 w-full text-xs'
                      onClick={() => setColumnFilters([])}
                    >
                      Clear filters
                    </Button>
                  )}
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {table.getFilteredRowModel().rows.length === 0 ? (
            <div className='border-t p-6'>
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
                    <TableRow
                      key={row.original.id}
                      data-state={row.getIsSelected() && 'selected'}
                    >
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

        <DataTableBulkActions table={table} entityName='booking'>
          <Button
            type='button'
            size='sm'
            variant='outline'
            className='h-8 gap-1.5 text-xs'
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
            <Check className='size-3.5' aria-hidden='true' />
            Check in selected
          </Button>
          <Button
            type='button'
            size='sm'
            variant='outline'
            className='h-8 gap-1.5 text-xs'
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
            <Download className='size-3.5' aria-hidden='true' />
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
                      roomNumber: roomNumber.trim() || 'Room 210',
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
  const [bookingDate, setBookingDate] = useState('2026-12-16')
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

  const parsedDate = parseISO(bookingDate)
  const dateDisplay = isValid(parsedDate)
    ? format(parsedDate, 'EEE, MMM d')
    : bookingDate

  const shiftDate = (delta: number) => {
    if (!isValid(parsedDate)) return
    const next = delta > 0 ? addDays(parsedDate, 1) : subDays(parsedDate, 1)
    setBookingDate(format(next, 'yyyy-MM-dd'))
  }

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
    toast.success(`Updated slot on ${dateDisplay} (demo).`)
    closeSlotEditor()
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div className='flex flex-wrap items-center gap-3'>
            <h1 className='text-xl font-bold tracking-tight sm:text-2xl'>
              Bookings
            </h1>
            <div className='inline-flex items-center rounded-lg border bg-card p-0.5'>
              <Button
                type='button'
                size='icon'
                variant='ghost'
                aria-label='Previous day'
                className='size-8'
                onClick={() => shiftDate(-1)}
              >
                <ChevronLeft className='size-4' aria-hidden='true' />
              </Button>
              <span className='px-2.5 text-sm font-medium tabular-nums'>
                {dateDisplay}
              </span>
              <Button
                type='button'
                size='icon'
                variant='ghost'
                aria-label='Next day'
                className='size-8'
                onClick={() => shiftDate(1)}
              >
                <ChevronRight className='size-4' aria-hidden='true' />
              </Button>
            </div>
          </div>

          <div className='flex flex-wrap items-center gap-2'>
            <Input
              value={roomSearch}
              onChange={(e) => setRoomSearch(e.target.value)}
              placeholder='Filter rooms...'
              aria-label='Filter hotel rooms'
              className='h-9 w-40 sm:w-44'
            />
            <div className='inline-flex items-center rounded-lg border bg-card p-0.5'>
              <Button
                type='button'
                size='icon'
                variant={view === 'grid' ? 'secondary' : 'ghost'}
                aria-label='Schedule grid view'
                className='size-8'
                onClick={() => setView('grid')}
              >
                <LayoutGrid className='size-4' aria-hidden='true' />
              </Button>
              <Button
                type='button'
                size='icon'
                variant={view === 'list' ? 'secondary' : 'ghost'}
                aria-label='List view'
                className='size-8'
                onClick={() => setView('list')}
              >
                <List className='size-4' aria-hidden='true' />
              </Button>
            </div>
            <Button
              type='button'
              className='h-9 gap-1.5'
              onClick={() => openSlotEditor(0, 0)}
            >
              <Plus className='size-4' aria-hidden='true' />
              <span>Booking Room</span>
            </Button>
          </div>
        </div>

        {visibleRooms.length === 0 ? (
          <DataState
            variant='filtered-empty'
            title='No matching hotel rooms'
            description='Reset room filter to inspect all hourly slots.'
            actionLabel='Reset filter'
            onAction={() => setRoomSearch('')}
          />
        ) : view === 'grid' ? (
          <Card className='min-w-0 gap-0 overflow-hidden py-0 shadow-none'>
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader className='bg-muted/30'>
                  <TableRow>
                    <TableHead className='w-28 border-e ps-5'>Time</TableHead>
                    {visibleRooms.map((row) => (
                      <TableHead
                        key={row.room}
                        className='min-w-44 border-e text-center last:border-e-0'
                      >
                        {row.room}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SLOT_HOURS.map((hr, slotIdx) => (
                    <TableRow key={hr} className='hover:bg-transparent'>
                      <TableCell className='border-e ps-5 align-top font-medium whitespace-nowrap text-muted-foreground tabular-nums'>
                        {hr}
                      </TableCell>
                      {visibleRooms.map((row) => {
                        const roomIdx = rooms.findIndex(
                          (r) => r.room === row.room
                        )
                        const slot = row.slots[slotIdx] ?? 'Available'
                        const isFree = slot === 'Available'
                        const cardStyle =
                          SLOT_CARD_STYLES[
                            (roomIdx + slotIdx) % SLOT_CARD_STYLES.length
                          ]
                        return (
                          <TableCell
                            key={`${row.room}-${hr}`}
                            className='border-e p-2 align-top last:border-e-0'
                          >
                            {isFree ? (
                              <button
                                type='button'
                                onClick={() => openSlotEditor(roomIdx, slotIdx)}
                                className='min-h-20 w-full rounded-lg border border-dashed px-3 py-2 text-center text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground'
                              >
                                Available
                              </button>
                            ) : (
                              <button
                                type='button'
                                onClick={() => openSlotEditor(roomIdx, slotIdx)}
                                className={cn(
                                  'flex min-h-20 w-full flex-col justify-between gap-2 rounded-lg border border-s-4 p-2.5 text-start transition-colors',
                                  cardStyle
                                )}
                              >
                                <div className='flex w-full items-center justify-between gap-1 text-xs text-muted-foreground'>
                                  <span className='tabular-nums'>
                                    ID{1928300 + roomIdx * 4 + slotIdx}
                                  </span>
                                  <MoreHorizontal
                                    className='size-3.5'
                                    aria-hidden='true'
                                  />
                                </div>
                                <span className='block truncate text-sm font-semibold text-foreground'>
                                  {slot}
                                </span>
                                <span className='flex items-center gap-1 text-xs text-muted-foreground tabular-nums'>
                                  <Clock
                                    className='size-3 shrink-0'
                                    aria-hidden='true'
                                  />
                                  <span>{hr} · 3h block</span>
                                </span>
                              </button>
                            )}
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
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
                          'rounded-md border p-2.5 text-start transition-colors hover:border-foreground/40',
                          s === 'Available'
                            ? 'border-dashed text-muted-foreground'
                            : 'bg-muted/30'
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
