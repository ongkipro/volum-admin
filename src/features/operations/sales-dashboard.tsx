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
  DollarSign,
  Download,
  Globe,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BarList } from '@/components/dashboard/bar-list'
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
  SALES_BEST_SELLERS,
  SALES_BY_COUNTRY,
  SALES_CATEGORY_MIX,
  type SalesCadence,
  SALES_REVENUE_SERIES,
  TRACK_SALES_ORDERS,
} from './operations-data'

type TrackedOrder = (typeof TRACK_SALES_ORDERS)[number]

const WORLD_MARKERS = [
  { code: 'US', label: 'United States ($142.8k)', cx: 88, cy: 76, r: 12 },
  { code: 'DE', label: 'Germany ($41.9k)', cx: 196, cy: 62, r: 8 },
  { code: 'SG', label: 'Singapore ($32.1k)', cx: 294, cy: 112, r: 7 },
  { code: 'ID', label: 'Indonesia ($78.4k)', cx: 308, cy: 128, r: 10 },
  { code: 'AU', label: 'Australia ($54.2k)', cx: 330, cy: 158, r: 9 },
]

export function SalesDashboard() {
  const [cadence, setCadence] = useState<SalesCadence>('monthly')
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const [deviceView, setDeviceView] = useState<'all' | 'desktop' | 'mobile'>(
    'all'
  )
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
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
          <DataTableColumnHeader column={column} title='Order' />
        ),
        cell: ({ row }) => (
          <span className='font-medium tabular-nums'>{row.original.id}</span>
        ),
      },
      {
        accessorKey: 'customer',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Buyer' />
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
        accessorKey: 'channel',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Channel' />
        ),
        filterFn: (row, id, value: string[]) =>
          !value?.length || value.includes(row.getValue(id)),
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
              row.original.status === 'delivered'
                ? 'success'
                : row.original.status === 'pending'
                  ? 'warning'
                  : 'processing'
            }
          />
        ),
        filterFn: (row, id, value: string[]) =>
          !value?.length || value.includes(row.getValue(id)),
      },
      {
        accessorKey: 'amount',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Amount'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='text-end font-semibold tabular-nums'>
            ${row.original.amount.toLocaleString('en-US')}
          </div>
        ),
      },
    ],
    []
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: preFilteredOrders,
    columns,
    state: {
      sorting,
      columnVisibility,
      globalFilter,
      pagination,
    },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    globalFilterFn: (row, _id, filterValue) => {
      const q = String(filterValue).toLowerCase()
      return (
        row.original.id.toLowerCase().includes(q) ||
        row.original.customer.toLowerCase().includes(q) ||
        row.original.product.toLowerCase().includes(q)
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
          title='Sales Dashboard'
          description='Channel revenue mix, regional demand, top sellers, and tracked order pipeline.'
          actions={
            <>
              <Tabs
                value={cadence}
                onValueChange={(v) => setCadence(v as SalesCadence)}
              >
                <TabsList>
                  <TabsTrigger value='daily'>Daily</TabsTrigger>
                  <TabsTrigger value='weekly'>Weekly</TabsTrigger>
                  <TabsTrigger value='monthly'>Monthly</TabsTrigger>
                </TabsList>
              </Tabs>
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
                    `volum-sales-${cadence}-demo.csv`,
                    ['period', 'desktop_usd', 'mobile_usd', 'orders'],
                    chartData.map((r) => [
                      r.label,
                      r.desktop,
                      r.mobile,
                      r.orders,
                    ])
                  )
                  toast.success(`Exported ${cadence} sales breakdown (CSV).`)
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
            title='Total Balance'
            value={`$${(totalDesktop + totalMobile).toLocaleString('en-US')}`}
            delta='+15.2% vs trailing window'
            deltaTone='positive'
            icon={<Wallet className='size-4' />}
          />
          <KpiCard
            title='Total Income'
            value={`$${Math.round(totalDesktop * 1.12).toLocaleString('en-US')}`}
            delta='+11.4% net settlement'
            deltaTone='positive'
            icon={<DollarSign className='size-4' />}
          />
          <KpiCard
            title='Total Expense'
            value={`$${Math.round(totalMobile * 0.42).toLocaleString('en-US')}`}
            delta={`${totalOrders.toLocaleString('en-US')} fulfilled orders`}
            deltaTone='neutral'
            icon={<ShoppingCart className='size-4' />}
          />
          <KpiCard
            title='Total Sales Tax'
            value={`$${Math.round((totalDesktop + totalMobile) * 0.085).toLocaleString('en-US')}`}
            delta='8.5% blended tax accrual'
            deltaTone='positive'
            icon={<TrendingUp className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-7'>
            <ChartCard
              title='Revenue by Device Channel'
              description='Select channel slice to inspect desktop vs mobile checkout revenue'
              caption='Grouped bar chart of sales revenue across desktop and mobile channels'
              action={
                <div className='flex flex-wrap items-center gap-1.5'>
                  {(
                    [
                      ['all', 'All', totalDesktop + totalMobile],
                      ['desktop', 'Desktop', totalDesktop],
                      ['mobile', 'Mobile', totalMobile],
                    ] as const
                  ).map(([key, label, total]) => (
                    <button
                      key={key}
                      type='button'
                      onClick={() => setDeviceView(key)}
                      className={cn(
                        'rounded-md border px-2.5 py-1 text-start text-xs transition-colors',
                        deviceView === key
                          ? 'border-primary bg-primary/10 font-semibold text-primary'
                          : 'hover:bg-muted/60'
                      )}
                    >
                      <span className='block text-[10px] text-muted-foreground'>
                        {label}
                      </span>
                      <span className='tabular-nums'>
                        ${Math.round(total / 1000).toLocaleString('en-US')}k
                      </span>
                    </button>
                  ))}
                </div>
              }
            >
              <ResponsiveContainer width='100%' height={270}>
                <BarChart data={chartData}>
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
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--popover-foreground)',
                    }}
                  />
                  {(deviceView === 'all' || deviceView === 'desktop') && (
                    <Bar
                      isAnimationActive={false}
                      dataKey='desktop'
                      name='Desktop'
                      fill='var(--chart-1)'
                      radius={[4, 4, 0, 0]}
                    />
                  )}
                  {(deviceView === 'all' || deviceView === 'mobile') && (
                    <Bar
                      isAnimationActive={false}
                      dataKey='mobile'
                      name='Mobile'
                      fill='var(--chart-2)'
                      radius={[4, 4, 0, 0]}
                    />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-5'>
            <ChartCard
              title='Customer Order Velocity'
              description='Order count across selected reporting cadence'
              caption='Area chart showing customer order count over time'
            >
              <ResponsiveContainer width='100%' height={270}>
                <AreaChart data={chartData}>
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
                    dataKey='orders'
                    name='Orders'
                    stroke='var(--primary)'
                    fill='var(--primary)'
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-5'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Sales by Countries
                </CardTitle>
                <CardDescription className='text-xs'>
                  Regional distribution and top markets
                </CardDescription>
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    className='h-8 gap-1.5 text-xs'
                  >
                    <Globe className='size-3.5' aria-hidden='true' />
                    Top countries
                  </Button>
                </PopoverTrigger>
                <PopoverContent align='end' className='w-64 space-y-2 text-xs'>
                  <p className='font-semibold'>Ranked export regions</p>
                  {SALES_BY_COUNTRY.map((country, idx) => (
                    <div
                      key={country.label}
                      className='flex items-center justify-between'
                    >
                      <span>
                        {idx + 1}. {country.label}
                      </span>
                      <span className='font-medium tabular-nums'>
                        {country.valueLabel} ({country.sublabel})
                      </span>
                    </div>
                  ))}
                </PopoverContent>
              </Popover>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='rounded-lg border bg-muted/20 p-2'>
                <svg
                  viewBox='0 0 400 185'
                  role='img'
                  aria-label='World sales footprint map'
                  className='h-36 w-full'
                >
                  <rect width='400' height='185' rx='8' fill='transparent' />
                  <path
                    d='M45,45 L125,40 L145,88 L112,135 L68,125 Z M168,38 L242,35 L268,95 L230,148 L178,122 Z M265,45 L355,48 L368,128 L315,172 L274,118 Z'
                    fill='currentColor'
                    className='text-muted/70'
                  />
                  {WORLD_MARKERS.map((m) => (
                    <g key={m.code}>
                      <circle
                        cx={m.cx}
                        cy={m.cy}
                        r={m.r + 5}
                        fill='var(--primary)'
                        fillOpacity={0.16}
                      />
                      <circle
                        cx={m.cx}
                        cy={m.cy}
                        r={m.r}
                        fill='var(--primary)'
                      />
                      <text
                        x={m.cx}
                        y={m.cy + 3}
                        textAnchor='middle'
                        className='fill-primary-foreground text-[8px] font-bold'
                      >
                        {m.code}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
              <BarList items={SALES_BY_COUNTRY} />
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Best Selling Product
                </CardTitle>
                <CardDescription className='text-xs'>
                  Top revenue SKUs across direct & wholesale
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
                  <ArrowUpRight className='size-3.5' aria-hidden='true' />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className='space-y-2.5'>
              {SALES_BEST_SELLERS.map((item) => (
                <div
                  key={item.sku}
                  className='flex items-center justify-between gap-2 rounded-lg border p-2.5 text-xs'
                >
                  <div className='min-w-0'>
                    <p className='truncate font-medium'>{item.name}</p>
                    <p className='text-muted-foreground'>
                      {item.sku} · {item.units} units
                    </p>
                  </div>
                  <div className='shrink-0 text-end'>
                    <p className='font-semibold tabular-nums'>
                      ${item.revenue.toLocaleString('en-US')}
                    </p>
                    <Badge variant='secondary' className='text-[10px]'>
                      {item.growth}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className='min-w-0 lg:col-span-3'>
            <ChartCard
              title='Category Mix'
              description='Share by product line'
              caption='Donut chart showing revenue share across product categories'
            >
              <div className='flex flex-col items-center gap-3'>
                <div className='h-[160px] w-full max-w-[180px]'>
                  <ResponsiveContainer width='100%' height={160}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={SALES_CATEGORY_MIX}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={42}
                        outerRadius={66}
                        paddingAngle={3}
                      >
                        {SALES_CATEGORY_MIX.map((item) => (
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
                  {SALES_CATEGORY_MIX.map((item) => (
                    <li
                      key={item.name}
                      className='flex items-center justify-between'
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

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
            <div>
              <CardTitle className='text-base font-semibold'>
                Track Order Status
              </CardTitle>
              <CardDescription className='text-xs'>
                Filterable fulfillment ledger across direct & B2B buyers
              </CardDescription>
            </div>
            <Button
              type='button'
              size='sm'
              variant='outline'
              className='h-8 gap-1.5 text-xs'
              onClick={() => {
                downloadCsv(
                  'volum-tracked-sales-orders.csv',
                  ['id', 'customer', 'product', 'channel', 'status', 'amount'],
                  table
                    .getFilteredRowModel()
                    .rows.map(({ original: o }) => [
                      o.id,
                      o.customer,
                      o.product,
                      o.channel,
                      o.status,
                      o.amount,
                    ])
                )
                toast.success('Exported tracked sales orders (CSV).')
              }}
            >
              <Download className='size-3.5' aria-hidden='true' />
              Export
            </Button>
          </CardHeader>
          <CardContent className='space-y-4'>
            <DataTableToolbar
              table={table}
              searchPlaceholder='Filter orders...'
              filters={[
                {
                  columnId: 'status',
                  title: 'Status',
                  options: [
                    { label: 'Delivered', value: 'delivered' },
                    { label: 'Shipped', value: 'shipped' },
                    { label: 'Processing', value: 'processing' },
                    { label: 'Pending', value: 'pending' },
                  ],
                },
                {
                  columnId: 'channel',
                  title: 'Channel',
                  options: [
                    { label: 'B2B Portal', value: 'B2B Portal' },
                    { label: 'Wholesale', value: 'Wholesale' },
                    { label: 'Direct Web', value: 'Direct Web' },
                    { label: 'Sales Rep', value: 'Sales Rep' },
                  ],
                },
              ]}
            />

            {table.getRowModel().rows.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No matching orders'
                description='Adjust search query or status filter to inspect pipeline orders.'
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
      </Main>
    </>
  )
}
