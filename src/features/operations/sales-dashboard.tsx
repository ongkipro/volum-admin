import { useMemo, useState } from 'react'
import { endOfDay, parseISO, startOfDay } from 'date-fns'
import { Link } from '@tanstack/react-router'
import {
  type ColumnDef,
  type PaginationState,
  type SortingState,
  type VisibilityState,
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
  ArrowUpRight,
  ChevronRight,
  DollarSign,
  Download,
  Landmark,
  Receipt,
  Search,
  Wallet,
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
import { downloadCsv } from '@/lib/csv'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChartCard } from '@/components/dashboard/chart-card'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { DataTableViewOptions } from '@/components/data-table/view-options'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  SALES_BEST_SELLERS,
  SALES_BY_COUNTRY,
  type SalesCadence,
  SALES_REVENUE_SERIES,
  TRACK_SALES_ORDERS,
} from './operations-data'

type TrackedOrder = (typeof TRACK_SALES_ORDERS)[number]

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
}

const WORLD_MARKERS = [
  {
    code: 'US',
    val: '$142.8k',
    x: 85,
    y: 78,
    left: '6%',
    top: '34%',
  },
  {
    code: 'DE',
    val: '$41.9k',
    x: 205,
    y: 62,
    left: '42%',
    top: '20%',
  },
  {
    code: 'ID',
    val: '$78.4k',
    x: 305,
    y: 126,
    left: '54%',
    top: '56%',
  },
  {
    code: 'AU',
    val: '$54.2k',
    x: 332,
    y: 158,
    left: '58%',
    top: '76%',
  },
]

export function SalesDashboard() {
  const [cadence, setCadence] = useState<SalesCadence>('monthly')
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(2026, 10, 19),
    to: new Date(2026, 11, 16),
  })
  const [deviceView, setDeviceView] = useState<'all' | 'desktop' | 'mobile'>(
    'all'
  )
  const [countryFilter, setCountryFilter] = useState('all')
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 6,
  })

  const chartData = SALES_REVENUE_SERIES[cadence]
  const totalDesktop = chartData.reduce((acc, r) => acc + r.desktop, 0)
  const totalMobile = chartData.reduce((acc, r) => acc + r.mobile, 0)
  const totalOrders = chartData.reduce((acc, r) => acc + r.orders, 0)

  const preFilteredOrders = useMemo(() => {
    if (!dateRange?.from) return TRACK_SALES_ORDERS
    const min = startOfDay(dateRange.from)
    const max = endOfDay(dateRange.to ?? dateRange.from)
    return TRACK_SALES_ORDERS.filter((row) => {
      const d = parseISO(row.date)
      return d >= min && d <= max
    })
  }, [dateRange])

  const columns = useMemo<ColumnDef<TrackedOrder>[]>(
    () => [
      {
        accessorKey: 'id',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='ID' />
        ),
        cell: ({ row }) => (
          <span className='font-medium tabular-nums'>{row.original.id}</span>
        ),
      },
      {
        accessorKey: 'customer',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Customer Name' />
        ),
        cell: ({ row }) => (
          <div>
            <div className='font-medium'>{row.original.customer}</div>
            <div className='text-xs text-muted-foreground'>
              {row.original.product}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'amount',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Amount' />
        ),
        cell: ({ row }) => (
          <span className='font-semibold tabular-nums'>
            ${row.original.amount.toLocaleString('en-US')}
          </span>
        ),
      },
      {
        accessorKey: 'channel',
        header: 'Channel',
        cell: ({ row }) => (
          <span className='text-muted-foreground'>{row.original.channel}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.status}
            tone={
              row.original.status === 'delivered'
                ? 'success'
                : row.original.status === 'shipped'
                  ? 'processing'
                  : 'warning'
            }
          />
        ),
      },
    ],
    []
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: preFilteredOrders,
    columns,
    state: { sorting, globalFilter, columnVisibility, pagination },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  const filteredCountries =
    countryFilter === 'all'
      ? SALES_BY_COUNTRY
      : SALES_BY_COUNTRY.filter((c) => c.label === countryFilter)

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h1 className='text-2xl font-bold tracking-tight'>Sales Dashboard</h1>
          <div className='flex flex-wrap items-center gap-2'>
            <DateRangePicker value={dateRange} onChange={setDateRange} />
            <Button
              type='button'
              size='sm'
              className='h-9 gap-1.5'
              onClick={() => {
                downloadCsv(
                  'volum-sales-orders-demo.csv',
                  ['id', 'customer', 'product', 'channel', 'status', 'amount'],
                  preFilteredOrders.map((r) => [
                    r.id,
                    r.customer,
                    r.product,
                    r.channel,
                    r.status,
                    r.amount,
                  ])
                )
                toast.success('Exported sales orders snapshot (CSV).')
              }}
            >
              <Download className='size-4' aria-hidden='true' />
              Export
            </Button>
          </div>
        </div>

        <div className='grid gap-4 xl:grid-cols-12'>
          <div className='min-w-0 xl:col-span-6'>
            <ChartCard
              title='Revenue Chart'
              description='Last 28 days · Desktop vs Mobile revenue'
              caption='Area chart showing Desktop and Mobile revenue split'
              action={
                <Tabs
                  value={cadence}
                  onValueChange={(v) => setCadence(v as SalesCadence)}
                >
                  <TabsList className='h-8'>
                    <TabsTrigger value='daily' className='px-2.5 text-xs'>
                      Daily
                    </TabsTrigger>
                    <TabsTrigger value='weekly' className='px-2.5 text-xs'>
                      Weekly
                    </TabsTrigger>
                    <TabsTrigger value='monthly' className='px-2.5 text-xs'>
                      Monthly
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              }
            >
              <div className='mb-3 flex flex-wrap gap-2'>
                <Button
                  type='button'
                  size='sm'
                  variant={deviceView === 'desktop' ? 'default' : 'outline'}
                  className='h-9 gap-2 px-3'
                  onClick={() =>
                    setDeviceView((v) => (v === 'desktop' ? 'all' : 'desktop'))
                  }
                >
                  <span className='text-xs opacity-75'>Desktop</span>
                  <span className='font-bold tabular-nums'>
                    ${totalDesktop.toLocaleString('en-US')}
                  </span>
                </Button>
                <Button
                  type='button'
                  size='sm'
                  variant={deviceView === 'mobile' ? 'default' : 'outline'}
                  className='h-9 gap-2 px-3'
                  onClick={() =>
                    setDeviceView((v) => (v === 'mobile' ? 'all' : 'mobile'))
                  }
                >
                  <span className='text-xs opacity-75'>Mobile</span>
                  <span className='font-bold tabular-nums'>
                    ${totalMobile.toLocaleString('en-US')}
                  </span>
                </Button>
              </div>
              <ResponsiveContainer width='100%' height={185}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient
                      id='salesRevFill'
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
                    tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  {deviceView !== 'mobile' && (
                    <Area
                      isAnimationActive={false}
                      type='monotone'
                      dataKey='desktop'
                      name='Desktop'
                      stroke='var(--foreground)'
                      fill='url(#salesRevFill)'
                      strokeWidth={2}
                    />
                  )}
                  {deviceView !== 'desktop' && (
                    <Area
                      isAnimationActive={false}
                      type='monotone'
                      dataKey='mobile'
                      name='Mobile'
                      stroke='#10b981'
                      fillOpacity={0}
                      strokeWidth={2}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='grid gap-4 sm:grid-cols-2 xl:col-span-6'>
            {[
              {
                title: 'Total Balance',
                val: `$${(totalDesktop + totalMobile).toLocaleString('en-US')}`,
                delta: '+3.6% vs last month',
                tone: 'text-emerald-600 dark:text-emerald-400',
                icon: Wallet,
              },
              {
                title: 'Total Income',
                val: '$78,000',
                delta: '+2.5% vs last month',
                tone: 'text-emerald-600 dark:text-emerald-400',
                icon: DollarSign,
              },
              {
                title: 'Total Expense',
                val: '$15,010',
                delta: '-6.0% vs last month',
                tone: 'text-rose-600 dark:text-rose-400',
                icon: Receipt,
              },
              {
                title: 'Total Sales Tax',
                val: '$9,090',
                delta: '+5.0% vs last month',
                tone: 'text-emerald-600 dark:text-emerald-400',
                icon: Landmark,
              },
            ].map((item) => (
              <Card key={item.title} className='justify-between shadow-none'>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                  <CardTitle className='text-sm font-medium text-muted-foreground'>
                    {item.title}
                  </CardTitle>
                  <item.icon
                    className='size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                </CardHeader>
                <CardContent className='space-y-3'>
                  <div className='text-2xl font-bold tracking-tight tabular-nums'>
                    {item.val}
                  </div>
                  <div className='flex items-center justify-between text-xs'>
                    <span className={cn('font-medium', item.tone)}>
                      {item.delta}
                    </span>
                    <Link
                      to='/ecommerce/orders'
                      className='inline-flex items-center gap-0.5 text-muted-foreground hover:text-foreground'
                    >
                      View details
                      <ArrowUpRight className='size-3.5' aria-hidden='true' />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className='grid gap-4 xl:grid-cols-12'>
          <Card className='min-w-0 shadow-none xl:col-span-4'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base font-semibold'>
                Customer Orders
              </CardTitle>
              <CardDescription className='text-xs'>
                Fulfillment velocity across selected cadence
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='flex items-baseline gap-2'>
                <span className='text-2xl font-bold tabular-nums'>
                  {totalOrders.toLocaleString('en-US')}
                </span>
                <span className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                  +9.4% (+245 this period)
                </span>
              </div>
              <ResponsiveContainer width='100%' height={205}>
                <BarChart data={chartData}>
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
                  />
                  <YAxis hide />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    isAnimationActive={false}
                    dataKey='orders'
                    name='Orders'
                    fill='var(--foreground)'
                    radius={[4, 4, 0, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none xl:col-span-8'>
            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Sales by Countries
                </CardTitle>
                <CardDescription className='text-xs'>
                  Keep track of all regional orders here
                </CardDescription>
              </div>
              <Select value={countryFilter} onValueChange={setCountryFilter}>
                <SelectTrigger
                  aria-label='Filter sales country'
                  className='h-8 w-36 text-xs'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>Top countries</SelectItem>
                  {SALES_BY_COUNTRY.map((c) => (
                    <SelectItem key={c.label} value={c.label}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardHeader>
            <CardContent className='grid items-center gap-5 md:grid-cols-12'>
              <div className='space-y-4 md:col-span-5'>
                <div>
                  <div className='text-xs text-muted-foreground'>
                    Top performing country
                  </div>
                  <div className='text-2xl font-bold tabular-nums'>
                    $142,800
                  </div>
                  <div className='text-xs text-muted-foreground'>
                    United States
                  </div>
                </div>
                <div className='grid grid-cols-2 gap-3 border-t pt-3 text-xs'>
                  <div>
                    <div className='text-muted-foreground'>Revenue growth</div>
                    <div className='text-base font-bold text-emerald-600 tabular-nums dark:text-emerald-400'>
                      +34%
                    </div>
                  </div>
                  <div>
                    <div className='text-muted-foreground'>Period</div>
                    <div className='text-base font-bold'>12 months</div>
                  </div>
                </div>
                <div className='divide-y text-xs'>
                  {filteredCountries.slice(0, 3).map((c) => (
                    <div
                      key={c.label}
                      className='flex items-center justify-between py-1.5'
                    >
                      <span className='font-medium'>{c.label}</span>
                      <span className='font-semibold tabular-nums'>
                        {c.valueLabel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className='relative overflow-hidden rounded-xl border bg-muted/20 p-3 md:col-span-7'>
                <svg
                  viewBox='0 0 420 200'
                  aria-hidden='true'
                  className='h-48 w-full'
                >
                  <path
                    d='M 36 62 L 122 50 L 136 92 L 96 122 L 48 112 Z M 176 46 L 238 40 L 254 78 L 222 104 L 180 86 Z M 266 56 L 368 50 L 380 112 L 298 134 L 258 98 Z M 302 140 L 368 136 L 372 178 L 312 180 Z'
                    fill='var(--muted)'
                    stroke='var(--border)'
                    strokeWidth='1'
                  />
                  {WORLD_MARKERS.map((m) => (
                    <circle
                      key={m.code}
                      cx={m.x}
                      cy={m.y}
                      r={5}
                      fill='var(--foreground)'
                    />
                  ))}
                </svg>
                {WORLD_MARKERS.map((m) => (
                  <span
                    key={m.code}
                    className='absolute rounded-md border bg-card px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-foreground shadow-xs'
                    style={{ left: m.left, top: m.top }}
                  >
                    {m.code} {m.val}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 xl:grid-cols-12'>
          <Card className='min-w-0 shadow-none xl:col-span-4'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Best Selling Product
                </CardTitle>
                <CardDescription className='text-xs'>
                  Top-selling products at a glance
                </CardDescription>
              </div>
              <Button
                asChild
                size='sm'
                variant='outline'
                className='h-8 gap-1 text-xs'
              >
                <Link to='/ecommerce/products'>
                  All products
                  <ChevronRight className='size-3.5' aria-hidden='true' />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className='divide-y'>
              {SALES_BEST_SELLERS.map((prod) => (
                <div
                  key={prod.sku}
                  className='flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0'
                >
                  <div className='flex min-w-0 items-center gap-3'>
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className='size-9 shrink-0 rounded-md border object-cover'
                    />
                    <div className='min-w-0'>
                      <p className='truncate text-sm font-medium'>
                        {prod.name}
                      </p>
                      <p className='text-xs text-muted-foreground'>
                        {prod.category}
                      </p>
                    </div>
                  </div>
                  <span className='shrink-0 text-xs font-medium text-muted-foreground tabular-nums'>
                    {prod.units} sold
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 overflow-hidden py-0 shadow-none xl:col-span-8'>
            <div className='space-y-4 p-5'>
              <div className='flex flex-wrap items-start justify-between gap-2'>
                <div>
                  <h2 className='text-base font-semibold'>
                    Track Order Status
                  </h2>
                  <p className='text-xs text-muted-foreground'>
                    Analyze order fulfillment and customer settlement velocity
                  </p>
                </div>
              </div>

              <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
                {[
                  { count: 43, label: 'New Order', delta: '+0.5%', pct: 68 },
                  { count: 12, label: 'On Progress', delta: '-0.3%', pct: 45 },
                  { count: 40, label: 'Completed', delta: '+0.5%', pct: 82 },
                  { count: 2, label: 'Return', delta: '-0.5%', pct: 16 },
                ].map((stat) => (
                  <div key={stat.label} className='space-y-1.5'>
                    <div className='text-xl font-bold tabular-nums'>
                      {stat.count}
                    </div>
                    <div className='text-xs text-muted-foreground'>
                      {stat.label}{' '}
                      <span className='text-emerald-600 dark:text-emerald-400'>
                        {stat.delta}
                      </span>
                    </div>
                    <Progress value={stat.pct} className='h-1.5' />
                  </div>
                ))}
              </div>

              <div className='flex flex-wrap items-center justify-between gap-2'>
                <div className='relative w-56 sm:w-64'>
                  <Search
                    className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <Input
                    value={globalFilter}
                    onChange={(e) => setGlobalFilter(e.target.value)}
                    placeholder='Filter orders...'
                    aria-label='Filter sales orders'
                    className='h-9 ps-8 text-sm'
                  />
                </div>
                <DataTableViewOptions table={table} />
              </div>
            </div>

            {table.getFilteredRowModel().rows.length === 0 ? (
              <div className='border-t p-6'>
                <DataState
                  variant='filtered-empty'
                  title='No matching orders'
                  description='Reset your search query or clear date range filter.'
                  actionLabel='Reset filters'
                  onAction={() => {
                    setGlobalFilter('')
                    setDateRange(undefined)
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
        </div>
      </Main>
    </>
  )
}
