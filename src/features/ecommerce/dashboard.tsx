import { useMemo, useState } from 'react'
import { endOfDay, parseISO, startOfDay } from 'date-fns'
import { Link } from '@tanstack/react-router'
import {
  type ColumnDef,
  type PaginationState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  Activity,
  DollarSign,
  Download,
  MoreHorizontal,
  Star,
  TrendingUp,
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
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BarList } from '@/components/dashboard/bar-list'
import { ChartCard } from '@/components/dashboard/chart-card'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { DataTableColumnHeader } from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  ECOMMERCE_PERIOD_KPIS,
  ECOMMERCE_REVENUE_SERIES,
  type EcommerceOrder,
  type EcommercePeriod,
  type EcommerceProduct,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  type OrderStatus,
  RETURNING_RATE_SERIES,
  REVIEW_DISTRIBUTION,
  SALES_BY_LOCATION,
  STORE_VISIT_SOURCES,
} from './ecommerce-data'

const ORDER_TONE = {
  pending: 'warning',
  packed: 'processing',
  shipped: 'processing',
  delivered: 'success',
  cancelled: 'failed',
} as const

type ProductRow = EcommerceProduct & { revenue: number }

export function EcommerceDashboard() {
  const [period, setPeriod] = useState<EcommercePeriod>('month')
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const [orderQuery, setOrderQuery] = useState('')
  const [orderStatus, setOrderStatus] = useState<'all' | OrderStatus>('all')
  const [orderSorting, setOrderSorting] = useState<SortingState>([
    { id: 'id', desc: true },
  ])
  const [orderPagination, setOrderPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  })

  const [productQuery, setProductQuery] = useState('')
  const [productSorting, setProductSorting] = useState<SortingState>([
    { id: 'unitsSold', desc: true },
  ])
  const [productPagination, setProductPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  })

  const kpis = ECOMMERCE_PERIOD_KPIS[period]
  const revenueData = ECOMMERCE_REVENUE_SERIES[period]
  const returningData = RETURNING_RATE_SERIES[period]

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase()
    return INITIAL_ORDERS.filter((o) => {
      const matchesQ =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q)
      const matchesStatus =
        orderStatus === 'all' || o.orderStatus === orderStatus
      const matchesDate = !dateRange?.from
        ? true
        : (() => {
            const d = parseISO(o.date)
            const from = startOfDay(dateRange.from)
            const to = endOfDay(dateRange.to ?? dateRange.from)
            return d >= from && d <= to
          })()
      return matchesQ && matchesStatus && matchesDate
    })
  }, [orderQuery, orderStatus, dateRange])

  const filteredProducts = useMemo<ProductRow[]>(() => {
    const q = productQuery.trim().toLowerCase()
    return INITIAL_PRODUCTS.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    ).map((p) => ({
      ...p,
      revenue: p.unitsSold * p.price,
    }))
  }, [productQuery])

  const orderColumns = useMemo<ColumnDef<EcommerceOrder>[]>(
    () => [
      {
        accessorKey: 'id',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Order' />
        ),
        cell: ({ row }) => (
          <Link
            to='/ecommerce/orders/$orderId'
            params={{ orderId: row.original.id }}
            className='font-medium hover:underline'
          >
            {row.original.id}
          </Link>
        ),
      },
      {
        accessorKey: 'customer',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Customer' />
        ),
      },
      {
        accessorKey: 'orderStatus',
        header: 'Status',
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.orderStatus}
            tone={ORDER_TONE[row.original.orderStatus]}
          />
        ),
      },
      {
        accessorKey: 'total',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Amount'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='text-end font-medium tabular-nums'>
            ${row.original.total.toFixed(2)}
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
                  aria-label={`Open menu for ${row.original.id}`}
                  className='size-7'
                >
                  <MoreHorizontal className='size-4' aria-hidden='true' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem asChild>
                  <Link
                    to='/ecommerce/orders/$orderId'
                    params={{ orderId: row.original.id }}
                  >
                    View order detail
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={async () => {
                    await navigator.clipboard?.writeText(row.original.id)
                    toast.success(`Copied ${row.original.id}.`)
                  }}
                >
                  Copy order ID
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    []
  )

  const productColumns = useMemo<ColumnDef<ProductRow>[]>(
    () => [
      {
        accessorKey: 'name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Product' />
        ),
        cell: ({ row }) => (
          <Link
            to='/ecommerce/products/$productId'
            params={{ productId: row.original.id }}
            className='font-medium hover:underline'
          >
            {row.original.name}
          </Link>
        ),
      },
      {
        accessorKey: 'unitsSold',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Units sold'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='text-end tabular-nums'>{row.original.unitsSold}</div>
        ),
      },
      {
        accessorKey: 'revenue',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Revenue'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='text-end font-medium tabular-nums'>
            ${row.original.revenue.toLocaleString('en-US')}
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
                  className='size-7'
                >
                  <MoreHorizontal className='size-4' aria-hidden='true' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem asChild>
                  <Link
                    to='/ecommerce/products/$productId'
                    params={{ productId: row.original.id }}
                  >
                    Open product
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={async () => {
                    await navigator.clipboard?.writeText(row.original.sku)
                    toast.success(`Copied SKU ${row.original.sku}.`)
                  }}
                >
                  Copy SKU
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
  const ordersTable = useReactTable({
    data: filteredOrders,
    columns: orderColumns,
    state: { sorting: orderSorting, pagination: orderPagination },
    onSortingChange: setOrderSorting,
    onPaginationChange: setOrderPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const productsTable = useReactTable({
    data: filteredProducts,
    columns: productColumns,
    state: { sorting: productSorting, pagination: productPagination },
    onSortingChange: setProductSorting,
    onPaginationChange: setProductPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const handleExport = () => {
    downloadCsv(
      `volum-ecommerce-${period}-demo.csv`,
      ['period', 'desktop_usd', 'mobile_usd'],
      revenueData.map((row) => [row.label, row.desktop, row.mobile])
    )
    toast.success(`Exported e-commerce ${period} revenue report (CSV).`)
  }

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <PageHeader
          title='E-Commerce Dashboard'
          description='Revenue velocity, storefront conversion, and best-selling catalog items.'
          actions={
            <>
              <Tabs
                value={period}
                onValueChange={(v) => setPeriod(v as EcommercePeriod)}
              >
                <TabsList>
                  <TabsTrigger value='week'>Week</TabsTrigger>
                  <TabsTrigger value='month'>Month</TabsTrigger>
                  <TabsTrigger value='year'>Year</TabsTrigger>
                </TabsList>
              </Tabs>
              <DateRangePicker
                value={dateRange}
                onChange={(next) => {
                  setDateRange(next)
                  setOrderPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
              />
              <Button
                type='button'
                onClick={handleExport}
                className='h-9 gap-2'
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
            </>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Total Revenue'
            value={kpis.revenue.value}
            delta={kpis.revenue.delta}
            deltaTone='positive'
            icon={<DollarSign className='size-4' />}
          />
          <KpiCard
            title='Monthly Recurring'
            value={kpis.mrr.value}
            delta={kpis.mrr.delta}
            deltaTone='positive'
            icon={<TrendingUp className='size-4' />}
          />
          <KpiCard
            title='Active Buyers'
            value={kpis.activeUsers.value}
            delta={kpis.activeUsers.delta}
            deltaTone='positive'
            icon={<Users className='size-4' />}
          />
          <KpiCard
            title='Buyer Growth'
            value={kpis.growth.value}
            delta={kpis.growth.delta}
            deltaTone='positive'
            icon={<Activity className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-7'>
            <ChartCard
              title='Total Revenue'
              description='Desktop vs Mobile storefront checkout totals'
              caption='Grouped bar chart comparing desktop and mobile e-commerce revenue'
            >
              <ResponsiveContainer width='100%' height={270}>
                <BarChart data={revenueData}>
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
                    tickFormatter={(v) =>
                      `$${Number(v) >= 1000 ? `${Math.round(Number(v) / 1000)}k` : v}`
                    }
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
                    dataKey='desktop'
                    name='Desktop'
                    fill='var(--chart-1)'
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey='mobile'
                    name='Mobile'
                    fill='var(--chart-2)'
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-5'>
            <ChartCard
              title='Returning Customer Rate'
              description='Share of repeat orders vs first-time checkouts'
              caption='Dual area trend showing returning versus first-time buyer percentages'
            >
              <ResponsiveContainer width='100%' height={270}>
                <AreaChart data={returningData}>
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
                    unit='%'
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
                    dataKey='returning'
                    name='Returning %'
                    stroke='var(--chart-1)'
                    fill='var(--chart-1)'
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                  <Area
                    isAnimationActive={false}
                    type='monotone'
                    dataKey='firstTime'
                    name='First-time %'
                    stroke='var(--chart-3)'
                    fill='var(--chart-3)'
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
          <Card className='min-w-0 shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Sales by Location
              </CardTitle>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 gap-1.5 text-xs'
                onClick={() => {
                  downloadCsv(
                    'volum-sales-by-location-demo.csv',
                    ['country', 'value', 'share_pct'],
                    SALES_BY_LOCATION.map((item) => [
                      item.label,
                      item.valueLabel,
                      item.percent,
                    ])
                  )
                  toast.success('Exported location breakdown (CSV).')
                }}
              >
                <Download className='size-3.5' aria-hidden='true' />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              <BarList items={SALES_BY_LOCATION} />
            </CardContent>
          </Card>

          <ChartCard
            title='Store Visits by Source'
            description='Attributed channel traffic mix'
            caption='Donut chart breaking down store visits across Direct, Social, Organic Search, and Email'
          >
            <div className='flex flex-col items-center gap-4 sm:flex-row'>
              <div className='h-[180px] w-full max-w-[200px]'>
                <ResponsiveContainer width='100%' height={180}>
                  <PieChart>
                    <Pie
                      isAnimationActive={false}
                      data={STORE_VISIT_SOURCES}
                      dataKey='value'
                      nameKey='name'
                      innerRadius={48}
                      outerRadius={74}
                      paddingAngle={3}
                    >
                      {STORE_VISIT_SOURCES.map((entry) => (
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
                {STORE_VISIT_SOURCES.map((item) => (
                  <li
                    key={item.name}
                    className='flex items-center justify-between gap-2'
                  >
                    <span className='flex items-center gap-2 text-muted-foreground'>
                      <span
                        className='size-2.5 rounded-full'
                        style={{ backgroundColor: item.fill }}
                        aria-hidden='true'
                      />
                      {item.name}
                    </span>
                    <span className='font-medium tabular-nums'>
                      {item.value.toLocaleString('en-US')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </ChartCard>

          <Card className='min-w-0 shadow-none md:col-span-2 xl:col-span-1'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Customer Reviews
              </CardTitle>
              <div className='flex items-center gap-1 text-sm font-semibold tabular-nums'>
                <Star
                  className='size-4 fill-amber-500 text-amber-500'
                  aria-hidden='true'
                />
                4.7 <span className='text-xs text-muted-foreground'>/ 5</span>
              </div>
            </CardHeader>
            <CardContent className='space-y-3'>
              {REVIEW_DISTRIBUTION.map((row) => (
                <div
                  key={row.label}
                  className='grid grid-cols-[56px_1fr_40px] items-center gap-2 text-xs'
                >
                  <span className='text-muted-foreground'>{row.label}</span>
                  <Progress value={row.percent} className='h-2' />
                  <span className='text-end font-medium tabular-nums'>
                    {row.valueLabel}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-6'>
            <CardHeader className='flex flex-col gap-3 space-y-0'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <CardTitle className='text-base font-semibold'>
                  Recent Orders
                </CardTitle>
                <div className='flex items-center gap-1.5'>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    className='h-8 gap-1.5 text-xs'
                    onClick={() => {
                      downloadCsv(
                        'volum-recent-orders-demo.csv',
                        ['id', 'customer', 'status', 'total', 'date'],
                        filteredOrders.map((o) => [
                          o.id,
                          o.customer,
                          o.orderStatus,
                          o.total,
                          o.date,
                        ])
                      )
                      toast.success('Exported recent orders (CSV).')
                    }}
                  >
                    <Download className='size-3.5' aria-hidden='true' />
                    Export
                  </Button>
                  <Button asChild size='sm' variant='outline' className='h-8'>
                    <Link to='/ecommerce/orders'>View all</Link>
                  </Button>
                </div>
              </div>
              <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
                <Input
                  value={orderQuery}
                  onChange={(e) => {
                    setOrderQuery(e.target.value)
                    setOrderPagination((p) => ({ ...p, pageIndex: 0 }))
                  }}
                  placeholder='Search orders...'
                  aria-label='Filter recent orders'
                  className='h-8 w-full sm:flex-1'
                />
                <Select
                  value={orderStatus}
                  onValueChange={(v) => {
                    setOrderStatus(v as 'all' | OrderStatus)
                    setOrderPagination((p) => ({ ...p, pageIndex: 0 }))
                  }}
                >
                  <SelectTrigger
                    aria-label='Filter recent order status'
                    className='h-8 w-full sm:w-36'
                  >
                    <SelectValue placeholder='Status' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All status</SelectItem>
                    <SelectItem value='pending'>Pending</SelectItem>
                    <SelectItem value='packed'>Packed</SelectItem>
                    <SelectItem value='shipped'>Shipped</SelectItem>
                    <SelectItem value='delivered'>Delivered</SelectItem>
                    <SelectItem value='cancelled'>Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className='space-y-3'>
              {ordersTable.getRowModel().rows.length === 0 ? (
                <DataState
                  variant='filtered-empty'
                  title='No matching orders'
                  description='Adjust search query, status, or date window.'
                  actionLabel='Reset filters'
                  onAction={() => {
                    setOrderQuery('')
                    setOrderStatus('all')
                    setDateRange(undefined)
                  }}
                />
              ) : (
                <div className='overflow-x-auto rounded-md border'>
                  <Table>
                    <TableHeader>
                      {ordersTable.getHeaderGroups().map((hg) => (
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
                      {ordersTable.getRowModel().rows.map((row) => (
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

              <div className='flex items-center justify-between text-xs text-muted-foreground'>
                <span>
                  Page {ordersTable.getState().pagination.pageIndex + 1} of{' '}
                  {Math.max(1, ordersTable.getPageCount())} (
                  {filteredOrders.length})
                </span>
                <div className='flex items-center gap-1'>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    disabled={!ordersTable.getCanPreviousPage()}
                    onClick={() => ordersTable.previousPage()}
                    className='h-7 px-2 text-xs'
                  >
                    Previous page
                  </Button>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    disabled={!ordersTable.getCanNextPage()}
                    onClick={() => ordersTable.nextPage()}
                    className='h-7 px-2 text-xs'
                  >
                    Next page
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-6'>
            <CardHeader className='flex flex-col gap-3 space-y-0'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <CardTitle className='text-base font-semibold'>
                  Best Selling Products
                </CardTitle>
                <div className='flex items-center gap-1.5'>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    className='h-8 gap-1.5 text-xs'
                    onClick={() => {
                      downloadCsv(
                        'volum-best-selling-products-demo.csv',
                        ['sku', 'product', 'units_sold', 'revenue_usd'],
                        filteredProducts.map((p) => [
                          p.sku,
                          p.name,
                          p.unitsSold,
                          p.revenue,
                        ])
                      )
                      toast.success('Exported best-selling catalog (CSV).')
                    }}
                  >
                    <Download className='size-3.5' aria-hidden='true' />
                    Export
                  </Button>
                  <Button asChild size='sm' variant='outline' className='h-8'>
                    <Link to='/ecommerce/products'>Catalog</Link>
                  </Button>
                </div>
              </div>
              <Input
                value={productQuery}
                onChange={(e) => {
                  setProductQuery(e.target.value)
                  setProductPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
                placeholder='Search products...'
                aria-label='Filter best selling products'
                className='h-8 w-full'
              />
            </CardHeader>
            <CardContent className='space-y-3'>
              {productsTable.getRowModel().rows.length === 0 ? (
                <DataState
                  variant='filtered-empty'
                  title='No matching products'
                  description='Clear product search to inspect catalog leaders.'
                  actionLabel='Reset search'
                  onAction={() => setProductQuery('')}
                />
              ) : (
                <div className='overflow-x-auto rounded-md border'>
                  <Table>
                    <TableHeader>
                      {productsTable.getHeaderGroups().map((hg) => (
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
                      {productsTable.getRowModel().rows.map((row) => (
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

              <div className='flex items-center justify-between text-xs text-muted-foreground'>
                <span>
                  Page {productsTable.getState().pagination.pageIndex + 1} of{' '}
                  {Math.max(1, productsTable.getPageCount())} (
                  {filteredProducts.length})
                </span>
                <div className='flex items-center gap-1'>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    disabled={!productsTable.getCanPreviousPage()}
                    onClick={() => productsTable.previousPage()}
                    className='h-7 px-2 text-xs'
                  >
                    Previous page
                  </Button>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    disabled={!productsTable.getCanNextPage()}
                    onClick={() => productsTable.nextPage()}
                    className='h-7 px-2 text-xs'
                  >
                    Next page
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}
