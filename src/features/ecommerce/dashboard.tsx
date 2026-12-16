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
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Download,
  MoreHorizontal,
  RefreshCw,
  Search,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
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
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  ECOMMERCE_OVERVIEW_KPIS,
  ECOMMERCE_REVENUE_MONTHS,
  type EcommerceOrder,
  type EcommercePeriod,
  type EcommerceProduct,
  FEATURED_REVIEW,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  type OrderStatus,
  RETURNING_RATE_SERIES,
  RETURNING_RATE_SUMMARY,
  REVIEW_DISTRIBUTION,
  SALES_BY_LOCATION,
  STORE_VISIT_SOURCES,
  getProductThumbnail,
} from './ecommerce-data'

const ORDER_TONE = {
  pending: 'warning',
  packed: 'processing',
  shipped: 'processing',
  delivered: 'success',
  cancelled: 'failed',
} as const

const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

const KPI_ICON = {
  revenue: DollarSign,
  mrr: RefreshCw,
  activeUsers: Users,
  growth: TrendingUp,
} as const

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
  fontSize: '12px',
}

type ProductRow = EcommerceProduct & { revenue: number }

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
}

export function EcommerceDashboard() {
  const [returningPeriod, setReturningPeriod] =
    useState<EcommercePeriod>('year')
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => ({
    from: new Date(2026, 10, 18),
    to: new Date(2026, 11, 15),
  }))
  const [orderQuery, setOrderQuery] = useState('')
  const [orderStatus, setOrderStatus] = useState<'all' | OrderStatus>('all')
  const [orderSorting, setOrderSorting] = useState<SortingState>([
    { id: 'id', desc: true },
  ])
  const [orderPagination, setOrderPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 8,
  })

  const [productQuery, setProductQuery] = useState('')
  const [productSorting, setProductSorting] = useState<SortingState>([
    { id: 'revenue', desc: true },
  ])
  const [productPagination, setProductPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 8,
  })

  const revenueTotals = useMemo(
    () =>
      ECOMMERCE_REVENUE_MONTHS.reduce(
        (acc, row) => ({
          desktop: acc.desktop + row.desktop,
          mobile: acc.mobile + row.mobile,
        }),
        { desktop: 0, mobile: 0 }
      ),
    []
  )

  const totalVisitors = useMemo(
    () => STORE_VISIT_SOURCES.reduce((acc, item) => acc + item.value, 0),
    []
  )

  const returningSummary = RETURNING_RATE_SUMMARY[returningPeriod]
  const returningData = RETURNING_RATE_SERIES[returningPeriod]

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase()
    return INITIAL_ORDERS.filter((o) => {
      const leadProduct = o.items[0]?.name.toLowerCase() ?? ''
      const matchesQ =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        leadProduct.includes(q)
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
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    ).map((p) => ({
      ...p,
      revenue: p.unitsSold * p.price,
    }))
  }, [productQuery])

  const maxUnitsSold = useMemo(
    () => Math.max(1, ...INITIAL_PRODUCTS.map((p) => p.unitsSold)),
    []
  )

  const orderColumns = useMemo<ColumnDef<EcommerceOrder>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'Order',
        cell: ({ row }) => (
          <div className='min-w-0'>
            <Link
              to='/ecommerce/orders/$orderId'
              params={{ orderId: row.original.id }}
              className='font-medium hover:underline'
            >
              {row.original.id}
            </Link>
            <p className='max-w-36 truncate text-xs text-muted-foreground'>
              {row.original.items[0]?.name ?? 'Custom Item'}
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'customer',
        header: 'Customer',
        cell: ({ row }) => (
          <div className='flex items-center gap-2.5'>
            <span
              aria-hidden='true'
              className='flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground'
            >
              {getInitials(row.original.customer)}
            </span>
            <span className='truncate font-medium'>
              {row.original.customer}
            </span>
          </div>
        ),
      },
      {
        accessorKey: 'orderStatus',
        header: 'Status',
        cell: ({ row }) => (
          <StatusBadge
            label={ORDER_STATUS_LABEL[row.original.orderStatus]}
            tone={ORDER_TONE[row.original.orderStatus]}
          />
        ),
      },
      {
        accessorKey: 'total',
        header: ({ column }) => (
          <div className='text-end'>
            <button
              type='button'
              className='inline-flex items-center gap-1 font-medium hover:text-foreground'
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === 'asc')
              }
            >
              Amount
            </button>
          </div>
        ),
        cell: ({ row }) => (
          <div className='text-end font-semibold tabular-nums'>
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
                  className='size-8'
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
        header: 'Product',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <img
              src={getProductThumbnail(row.original.sku)}
              alt={row.original.name}
              className='size-9 shrink-0 rounded-lg border bg-muted/30 object-cover'
            />
            <div className='min-w-0'>
              <Link
                to='/ecommerce/products/$productId'
                params={{ productId: row.original.id }}
                className='block max-w-40 truncate font-medium hover:underline'
              >
                {row.original.name}
              </Link>
              <p className='text-xs text-muted-foreground tabular-nums'>
                ${row.original.price.toFixed(2)}
              </p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'unitsSold',
        header: ({ column }) => (
          <button
            type='button'
            className='inline-flex items-center gap-1 font-medium hover:text-foreground'
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Units sold
          </button>
        ),
        cell: ({ row }) => {
          const ratio = Math.round(
            (row.original.unitsSold / maxUnitsSold) * 100
          )
          return (
            <div className='flex items-center gap-2.5'>
              <div className='hidden h-1.5 w-14 overflow-hidden rounded-full bg-muted sm:block'>
                <div
                  className='h-full rounded-full bg-foreground'
                  style={{ width: `${ratio}%` }}
                />
              </div>
              <span className='tabular-nums'>{row.original.unitsSold}</span>
            </div>
          )
        },
      },
      {
        accessorKey: 'revenue',
        header: ({ column }) => (
          <div className='text-end'>
            <button
              type='button'
              className='inline-flex items-center gap-1 font-medium hover:text-foreground'
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === 'asc')
              }
            >
              Revenue
            </button>
          </div>
        ),
        cell: ({ row }) => (
          <div className='text-end font-semibold tabular-nums'>
            $
            {row.original.revenue.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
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
    [maxUnitsSold]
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

  const handleExportOverview = () => {
    downloadCsv(
      'volum-ecommerce-overview-demo.csv',
      ['month', 'desktop_usd', 'mobile_usd'],
      ECOMMERCE_REVENUE_MONTHS.map((row) => [
        row.month,
        row.desktop,
        row.mobile,
      ])
    )
    toast.success('Exported 6-month storefront revenue report (CSV).')
  }

  const orderPageIdx = ordersTable.getState().pagination.pageIndex
  const orderPageSize = ordersTable.getState().pagination.pageSize
  const orderStart =
    filteredOrders.length === 0 ? 0 : orderPageIdx * orderPageSize + 1
  const orderEnd = Math.min(
    (orderPageIdx + 1) * orderPageSize,
    filteredOrders.length
  )

  const productPageIdx = productsTable.getState().pagination.pageIndex
  const productPageSize = productsTable.getState().pagination.pageSize
  const productStart =
    filteredProducts.length === 0 ? 0 : productPageIdx * productPageSize + 1
  const productEnd = Math.min(
    (productPageIdx + 1) * productPageSize,
    filteredProducts.length
  )

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <h1 className='text-xl font-bold tracking-tight sm:text-2xl'>
            E-Commerce Dashboard
          </h1>
          <div className='flex flex-wrap items-center gap-2'>
            <DateRangePicker
              value={dateRange}
              onChange={(next) => {
                setDateRange(next)
                setOrderPagination((p) => ({ ...p, pageIndex: 0 }))
              }}
            />
            <Button
              type='button'
              onClick={handleExportOverview}
              className='h-9 gap-2'
            >
              <Download className='size-4' aria-hidden='true' />
              <span>Export</span>
            </Button>
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          {ECOMMERCE_OVERVIEW_KPIS.map((kpi) => {
            const Icon = KPI_ICON[kpi.id]
            return (
              <Card key={kpi.id} className='gap-3 py-5 shadow-none'>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-0'>
                  <CardTitle className='text-sm font-medium text-muted-foreground'>
                    {kpi.title}
                  </CardTitle>
                  <Icon
                    className='size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                </CardHeader>
                <CardContent className='space-y-1.5'>
                  <div className='text-2xl font-bold tracking-tight tabular-nums'>
                    {kpi.value}
                  </div>
                  <p className='text-xs text-muted-foreground'>
                    <span
                      className={cn(
                        'font-medium tabular-nums',
                        kpi.positive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      )}
                    >
                      {kpi.delta}
                    </span>{' '}
                    {kpi.suffix}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-6'>
            <CardHeader className='flex flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between'>
              <div className='space-y-1'>
                <CardTitle className='text-base font-semibold'>
                  Total Revenue
                </CardTitle>
                <CardDescription className='text-xs'>
                  Income in the last 6 months
                </CardDescription>
              </div>
              <div className='flex flex-wrap items-center gap-4 text-xs'>
                <span className='inline-flex items-center gap-1.5 text-muted-foreground'>
                  <span
                    className='size-2 rounded-full bg-foreground'
                    aria-hidden='true'
                  />
                  Desktop
                  <strong className='font-semibold text-foreground tabular-nums'>
                    ${revenueTotals.desktop.toLocaleString('en-US')}
                  </strong>
                </span>
                <span className='inline-flex items-center gap-1.5 text-muted-foreground'>
                  <span
                    className='size-2 rounded-full bg-muted-foreground/45'
                    aria-hidden='true'
                  />
                  Mobile
                  <strong className='font-semibold text-foreground tabular-nums'>
                    ${revenueTotals.mobile.toLocaleString('en-US')}
                  </strong>
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <figure aria-label='Grouped bar chart of Desktop vs Mobile monthly revenue'>
                <ResponsiveContainer width='100%' height={260}>
                  <BarChart
                    data={ECOMMERCE_REVENUE_MONTHS}
                    margin={{ top: 8, right: 4, left: 4, bottom: 0 }}
                    barGap={6}
                  >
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
                    <Tooltip
                      cursor={{ fill: 'var(--muted)', fillOpacity: 0.35 }}
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(val) =>
                        `$${Number(val ?? 0).toLocaleString('en-US')}`
                      }
                    />
                    <Bar
                      isAnimationActive={false}
                      dataKey='desktop'
                      name='Desktop'
                      fill='var(--foreground)'
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      isAnimationActive={false}
                      dataKey='mobile'
                      name='Mobile'
                      fill='var(--muted-foreground)'
                      fillOpacity={0.35}
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
                <figcaption className='sr-only'>
                  Monthly checkout revenue split between desktop and mobile
                  orders over the past six months.
                </figcaption>
              </figure>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-6'>
            <CardHeader className='flex flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between'>
              <div className='space-y-1'>
                <CardTitle className='text-base font-semibold'>
                  Returning Rate
                </CardTitle>
                <CardDescription className='text-xs'>
                  Revenue from returning vs new customers
                </CardDescription>
              </div>
              <Tabs
                value={returningPeriod}
                onValueChange={(v) => setReturningPeriod(v as EcommercePeriod)}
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
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <div className='flex flex-wrap items-baseline gap-2'>
                  <span className='text-2xl font-bold tracking-tight tabular-nums'>
                    {returningSummary.total}
                  </span>
                  <span className='text-xs font-medium text-emerald-600 tabular-nums dark:text-emerald-400'>
                    {returningSummary.delta}
                  </span>
                  <span className='text-xs text-muted-foreground'>
                    vs last period
                  </span>
                </div>
                <div className='flex items-center gap-4 text-xs text-muted-foreground'>
                  <span className='inline-flex items-center gap-1.5'>
                    <span
                      className='size-2 rounded-full bg-emerald-500'
                      aria-hidden='true'
                    />
                    Returning
                  </span>
                  <span className='inline-flex items-center gap-1.5'>
                    <span
                      className='size-2 rounded-full bg-amber-500'
                      aria-hidden='true'
                    />
                    New
                  </span>
                </div>
              </div>

              <figure aria-label='Area chart comparing returning and new customer revenue'>
                <ResponsiveContainer width='100%' height={224}>
                  <AreaChart
                    data={returningData}
                    margin={{ top: 8, right: 6, left: 6, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id='ecomReturningGrad'
                        x1='0'
                        y1='0'
                        x2='0'
                        y2='1'
                      >
                        <stop
                          offset='5%'
                          stopColor='#10b981'
                          stopOpacity={0.22}
                        />
                        <stop
                          offset='95%'
                          stopColor='#10b981'
                          stopOpacity={0.01}
                        />
                      </linearGradient>
                      <linearGradient
                        id='ecomNewGrad'
                        x1='0'
                        y1='0'
                        x2='0'
                        y2='1'
                      >
                        <stop
                          offset='5%'
                          stopColor='#f59e0b'
                          stopOpacity={0.18}
                        />
                        <stop
                          offset='95%'
                          stopColor='#f59e0b'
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
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      padding={{ left: 12, right: 12 }}
                    />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(val) =>
                        `$${Number(val ?? 0).toLocaleString('en-US')}`
                      }
                    />
                    <Area
                      isAnimationActive={false}
                      type='monotone'
                      dataKey='returning'
                      name='Returning'
                      stroke='#10b981'
                      fill='url(#ecomReturningGrad)'
                      strokeWidth={2}
                    />
                    <Area
                      isAnimationActive={false}
                      type='monotone'
                      dataKey='newBuyers'
                      name='New'
                      stroke='#f59e0b'
                      fill='url(#ecomNewGrad)'
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
                <figcaption className='sr-only'>
                  Returning versus new buyer checkout revenue trend across the
                  selected interval.
                </figcaption>
              </figure>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
          <Card className='min-w-0 shadow-none'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0'>
              <div className='space-y-1'>
                <CardTitle className='text-base font-semibold'>
                  Sales by Location
                </CardTitle>
                <CardDescription className='text-xs'>
                  Income in the last 28 days
                </CardDescription>
              </div>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 gap-1.5 text-xs'
                onClick={() => {
                  downloadCsv(
                    'volum-sales-by-location-demo.csv',
                    ['country', 'value', 'delta', 'share_pct'],
                    SALES_BY_LOCATION.map((item) => [
                      item.label,
                      item.valueLabel,
                      item.delta,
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
            <CardContent className='space-y-2'>
              {SALES_BY_LOCATION.map((item) => (
                <div
                  key={item.label}
                  className='relative flex items-center justify-between gap-2 overflow-hidden rounded-lg bg-muted/30 px-3 py-2 text-sm'
                >
                  <div
                    aria-hidden='true'
                    className='pointer-events-none absolute inset-y-0 start-0 rounded-lg bg-muted/90 dark:bg-muted/70'
                    style={{ width: `${item.percent}%` }}
                  />
                  <span className='relative font-medium'>{item.label}</span>
                  <div className='relative flex items-center gap-2 tabular-nums'>
                    <span className='font-semibold'>{item.valueLabel}</span>
                    <span
                      className={cn(
                        'w-11 text-end text-xs font-medium',
                        item.positive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      )}
                    >
                      {item.delta}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Store Visits by Source
              </CardTitle>
              <CardDescription className='text-xs'>
                Where your visitors come from
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <figure aria-label='Donut chart showing attributed store visits by traffic source'>
                <div className='relative h-[200px] w-full'>
                  <ResponsiveContainer width='100%' height={200}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={STORE_VISIT_SOURCES}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={58}
                        outerRadius={84}
                        paddingAngle={2}
                        stroke='var(--card)'
                        strokeWidth={2}
                      >
                        {STORE_VISIT_SOURCES.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center'>
                    <span className='text-xs text-muted-foreground'>
                      Visitors
                    </span>
                    <span className='text-2xl font-bold tracking-tight tabular-nums'>
                      {totalVisitors.toLocaleString('en-US')}
                    </span>
                  </div>
                </div>
                <figcaption className='sr-only'>
                  Traffic channel distribution across Direct, Social, Email,
                  Referrals, and Other visits.
                </figcaption>
              </figure>

              <ul className='space-y-2.5 text-sm'>
                {STORE_VISIT_SOURCES.map((item) => (
                  <li
                    key={item.name}
                    className='flex items-center justify-between gap-2'
                  >
                    <span className='flex items-center gap-2 text-muted-foreground'>
                      <span
                        className={cn(
                          'size-2.5 shrink-0 rounded-full',
                          item.dotClass
                        )}
                        aria-hidden='true'
                      />
                      <span>{item.name}</span>
                    </span>
                    <span className='flex items-center gap-3 tabular-nums'>
                      <strong className='font-semibold'>
                        {item.value.toLocaleString('en-US')}
                      </strong>
                      <span className='w-11 text-end text-xs text-muted-foreground'>
                        {item.percent.toFixed(1)}%
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none md:col-span-2 xl:col-span-1'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0'>
              <div className='space-y-1'>
                <CardTitle className='text-base font-semibold'>
                  Customer Reviews
                </CardTitle>
                <CardDescription className='text-xs'>
                  Based on 7,875 verified purchases
                </CardDescription>
              </div>
              <Button
                asChild
                size='sm'
                variant='outline'
                className='h-8 gap-1 text-xs'
              >
                <Link
                  to='/ecommerce/products/$productId'
                  params={{ productId: 'prod-01' }}
                >
                  View All
                  <ChevronRight className='size-3.5' aria-hidden='true' />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex flex-wrap items-baseline gap-2.5'>
                <span className='text-2xl font-bold tracking-tight tabular-nums'>
                  4.7
                </span>
                <div
                  className='flex items-center gap-0.5 text-amber-400'
                  aria-label='4.7 out of 5 stars'
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className='size-4 fill-amber-400 text-amber-400'
                      aria-hidden='true'
                    />
                  ))}
                </div>
                <span className='text-xs text-muted-foreground'>out of 5</span>
              </div>

              <div className='space-y-2'>
                {REVIEW_DISTRIBUTION.map((row) => (
                  <div
                    key={row.stars}
                    className='flex items-center gap-3 text-xs'
                  >
                    <span className='w-3 font-medium tabular-nums'>
                      {row.stars}
                    </span>
                    <div className='h-1.5 flex-1 overflow-hidden rounded-full bg-muted'>
                      <div
                        className='h-full rounded-full bg-amber-500'
                        style={{ width: `${row.percent}%` }}
                      />
                    </div>
                    <span className='w-11 text-end text-muted-foreground tabular-nums'>
                      {row.count.toLocaleString('en-US')}
                    </span>
                  </div>
                ))}
              </div>

              <div className='space-y-1.5 border-t pt-4'>
                <div className='flex items-center justify-between gap-2'>
                  <div className='flex items-center gap-0.5 text-amber-400'>
                    {Array.from({ length: FEATURED_REVIEW.rating }).map(
                      (_, idx) => (
                        <Star
                          key={idx}
                          className='size-3.5 fill-amber-400 text-amber-400'
                          aria-hidden='true'
                        />
                      )
                    )}
                  </div>
                  <span className='text-xs text-muted-foreground'>
                    {FEATURED_REVIEW.date}
                  </span>
                </div>
                <p className='text-sm font-semibold'>{FEATURED_REVIEW.title}</p>
                <p className='line-clamp-2 text-xs leading-relaxed text-muted-foreground'>
                  {FEATURED_REVIEW.comment}
                </p>
                <p className='text-xs text-muted-foreground'>
                  {FEATURED_REVIEW.author} · Verified purchase
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='flex min-w-0 flex-col justify-between gap-0 overflow-hidden py-0 shadow-none lg:col-span-6'>
            <div>
              <div className='space-y-3 px-5 py-4'>
                <div className='flex flex-wrap items-start justify-between gap-2'>
                  <div className='space-y-0.5'>
                    <CardTitle className='text-base font-semibold'>
                      Recent Orders
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      {filteredOrders.length} orders in the last 30 days
                    </CardDescription>
                  </div>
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
                </div>

                <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
                  <div className='relative flex-1'>
                    <Search
                      className='pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground'
                      aria-hidden='true'
                    />
                    <Input
                      value={orderQuery}
                      onChange={(e) => {
                        setOrderQuery(e.target.value)
                        setOrderPagination((p) => ({ ...p, pageIndex: 0 }))
                      }}
                      placeholder='Search orders...'
                      aria-label='Filter recent orders'
                      className='h-8 w-full ps-8'
                    />
                  </div>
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
              </div>

              {ordersTable.getRowModel().rows.length === 0 ? (
                <div className='border-t p-6'>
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
                </div>
              ) : (
                <div className='overflow-x-auto border-t'>
                  <Table>
                    <TableHeader className='bg-muted/30'>
                      {ordersTable.getHeaderGroups().map((hg) => (
                        <TableRow key={hg.id}>
                          {hg.headers.map((header) => (
                            <TableHead
                              key={header.id}
                              className='first:ps-5 last:pe-5'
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
                      {ordersTable.getRowModel().rows.map((row) => (
                        <TableRow key={row.id}>
                          {row.getVisibleCells().map((cell) => (
                            <TableCell
                              key={cell.id}
                              className='first:ps-5 last:pe-5'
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
            </div>

            <div className='flex items-center justify-between border-t px-5 py-3 text-xs text-muted-foreground'>
              <span className='tabular-nums'>
                {orderStart} - {orderEnd} of {filteredOrders.length} orders
              </span>
              <div className='flex items-center gap-1'>
                <Button
                  type='button'
                  size='icon'
                  variant='outline'
                  aria-label='Previous orders page'
                  disabled={!ordersTable.getCanPreviousPage()}
                  onClick={() => ordersTable.previousPage()}
                  className='size-8'
                >
                  <ChevronLeft className='size-3.5' aria-hidden='true' />
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant='outline'
                  aria-label='Next orders page'
                  disabled={!ordersTable.getCanNextPage()}
                  onClick={() => ordersTable.nextPage()}
                  className='size-8'
                >
                  <ChevronRight className='size-3.5' aria-hidden='true' />
                </Button>
              </div>
            </div>
          </Card>

          <Card className='flex min-w-0 flex-col justify-between gap-0 overflow-hidden py-0 shadow-none lg:col-span-6'>
            <div>
              <div className='space-y-3 px-5 py-4'>
                <div className='flex flex-wrap items-start justify-between gap-2'>
                  <div className='space-y-0.5'>
                    <CardTitle className='text-base font-semibold'>
                      Best Selling Products
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      Top {filteredProducts.length} products by revenue
                    </CardDescription>
                  </div>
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
                    <Button
                      asChild
                      size='sm'
                      variant='outline'
                      className='h-8 text-xs'
                    >
                      <Link to='/ecommerce/products'>Catalog</Link>
                    </Button>
                  </div>
                </div>

                <div className='relative'>
                  <Search
                    className='pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <Input
                    value={productQuery}
                    onChange={(e) => {
                      setProductQuery(e.target.value)
                      setProductPagination((p) => ({ ...p, pageIndex: 0 }))
                    }}
                    placeholder='Search products...'
                    aria-label='Filter best selling products'
                    className='h-8 w-full ps-8'
                  />
                </div>
              </div>

              {productsTable.getRowModel().rows.length === 0 ? (
                <div className='border-t p-6'>
                  <DataState
                    variant='filtered-empty'
                    title='No matching products'
                    description='Clear product search to inspect catalog leaders.'
                    actionLabel='Reset search'
                    onAction={() => setProductQuery('')}
                  />
                </div>
              ) : (
                <div className='overflow-x-auto border-t'>
                  <Table>
                    <TableHeader className='bg-muted/30'>
                      {productsTable.getHeaderGroups().map((hg) => (
                        <TableRow key={hg.id}>
                          {hg.headers.map((header) => (
                            <TableHead
                              key={header.id}
                              className='first:ps-5 last:pe-5'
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
                      {productsTable.getRowModel().rows.map((row) => (
                        <TableRow key={row.id}>
                          {row.getVisibleCells().map((cell) => (
                            <TableCell
                              key={cell.id}
                              className='first:ps-5 last:pe-5'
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
            </div>

            <div className='flex items-center justify-between border-t px-5 py-3 text-xs text-muted-foreground'>
              <span className='tabular-nums'>
                {productStart} - {productEnd} of {filteredProducts.length}{' '}
                products
              </span>
              <div className='flex items-center gap-1'>
                <Button
                  type='button'
                  size='icon'
                  variant='outline'
                  aria-label='Previous products page'
                  disabled={!productsTable.getCanPreviousPage()}
                  onClick={() => productsTable.previousPage()}
                  className='size-8'
                >
                  <ChevronLeft className='size-3.5' aria-hidden='true' />
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant='outline'
                  aria-label='Next products page'
                  disabled={!productsTable.getCanNextPage()}
                  onClick={() => productsTable.nextPage()}
                  className='size-8'
                >
                  <ChevronRight className='size-3.5' aria-hidden='true' />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </Main>
    </>
  )
}
