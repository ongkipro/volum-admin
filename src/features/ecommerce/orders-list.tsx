import { useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  type ColumnDef,
  type ColumnFiltersState,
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
  Check,
  Columns3,
  Copy,
  Download,
  MoreHorizontal,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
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
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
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
  type EcommerceOrder,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  type OrderStatus,
  formatOrderDate,
  getProductThumbnail,
} from './ecommerce-data'

const ORDER_TONE: Record<
  OrderStatus,
  'success' | 'processing' | 'warning' | 'failed'
> = {
  pending: 'warning',
  packed: 'processing',
  shipped: 'processing',
  delivered: 'success',
  cancelled: 'failed',
}

const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

const COLUMN_LABEL: Record<string, string> = {
  id: 'Order',
  product: 'Product',
  customer: 'Customer',
  orderType: 'Type',
  total: 'Price',
  date: 'Date',
  orderStatus: 'Status',
}

type OrderTabFilter = 'all' | 'pending' | 'shipped' | 'delivered' | 'cancelled'

const TYPE_OPTIONS: ('Sale' | 'Refund')[] = ['Sale', 'Refund']
const STATUS_OPTIONS: OrderStatus[] = [
  'pending',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
]

export function OrdersList() {
  const [orders, setOrders] = useState<EcommerceOrder[]>(INITIAL_ORDERS)
  const [tab, setTab] = useState<OrderTabFilter>('all')
  const [globalFilter, setGlobalFilter] = useState('')
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'date', desc: true },
  ])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })

  const [createOpen, setCreateOpen] = useState(false)
  const [customer, setCustomer] = useState('')
  const [email, setEmail] = useState('')
  const [productId, setProductId] = useState(INITIAL_PRODUCTS[0].id)
  const [orderType, setOrderType] = useState<'Sale' | 'Refund'>('Sale')
  const [amount, setAmount] = useState(String(INITIAL_PRODUCTS[0].price))
  const createTriggerRef = useRef<HTMLButtonElement | null>(null)
  const orderSeqRef = useRef(4835)

  const tabOrders = useMemo(() => {
    if (tab === 'all') return orders
    if (tab === 'pending') {
      return orders.filter(
        (o) => o.orderStatus === 'pending' || o.orderStatus === 'packed'
      )
    }
    return orders.filter((o) => o.orderStatus === tab)
  }, [orders, tab])

  const summary = useMemo(() => {
    const pending = orders.filter(
      (o) => o.orderStatus === 'pending' || o.orderStatus === 'packed'
    ).length
    const shipped = orders.filter((o) => o.orderStatus === 'shipped').length
    const revenue = orders
      .filter((o) => o.orderType !== 'Refund' && o.orderStatus !== 'cancelled')
      .reduce((acc, o) => acc + o.total, 0)
    return { total: orders.length, pending, shipped, revenue }
  }, [orders])

  const columns = useMemo<ColumnDef<EcommerceOrder>[]>(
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
            aria-label='Select all'
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(!!v)}
            aria-label={`Select ${row.original.id}`}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'id',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Order' />
        ),
        cell: ({ row }) => (
          <Link
            to='/ecommerce/orders/$orderId'
            params={{ orderId: row.original.id }}
            className='font-medium text-muted-foreground transition-colors hover:text-foreground hover:underline'
          >
            {row.original.id}
          </Link>
        ),
      },
      {
        id: 'product',
        accessorFn: (row) => row.items[0]?.name ?? 'Custom Item',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Product' />
        ),
        cell: ({ row }) => {
          const lead = row.original.items[0]
          const extraProducts = Math.max(0, row.original.items.length - 1)
          const itemLabel = lead?.name ?? 'Custom Item'
          return (
            <div className='flex items-center gap-3'>
              <img
                src={getProductThumbnail(lead?.sku ?? 'VLM-SND-101')}
                alt={itemLabel}
                className='size-10 shrink-0 rounded-lg border bg-muted/30 object-cover'
              />
              <div className='min-w-0'>
                <Link
                  to='/ecommerce/orders/$orderId'
                  params={{ orderId: row.original.id }}
                  className='block max-w-64 truncate font-medium hover:underline'
                >
                  {itemLabel}
                </Link>
                {extraProducts > 0 && (
                  <p className='text-xs text-muted-foreground'>
                    +{extraProducts} more item{extraProducts > 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'customer',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Customer' />
        ),
        cell: ({ row }) => (
          <div className='min-w-0'>
            <div className='font-medium'>{row.original.customer}</div>
            <div className='truncate text-xs text-muted-foreground'>
              {row.original.email}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'orderType',
        header: 'Type',
        cell: ({ row }) => (
          <span className='text-sm text-foreground'>
            {row.original.orderType}
          </span>
        ),
        filterFn: (row, id, val) =>
          Array.isArray(val) && val.includes(row.getValue(id)),
      },
      {
        accessorKey: 'total',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Price' />
        ),
        cell: ({ row }) => (
          <div className='font-semibold tabular-nums'>
            ${row.original.total.toFixed(2)}
          </div>
        ),
      },
      {
        accessorKey: 'date',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Date' />
        ),
        cell: ({ row }) => (
          <span className='text-nowrap text-muted-foreground tabular-nums'>
            {formatOrderDate(row.original.date)}
          </span>
        ),
      },
      {
        accessorKey: 'orderStatus',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => (
          <StatusBadge
            label={ORDER_STATUS_LABEL[row.original.orderStatus]}
            tone={ORDER_TONE[row.original.orderStatus]}
          />
        ),
        filterFn: (row, id, val) =>
          Array.isArray(val) && val.includes(row.getValue(id)),
      },
      {
        id: 'actions',
        enableHiding: false,
        cell: ({ row }) => {
          const order = row.original
          return (
            <div className='text-end'>
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    aria-label={`Open menu for ${order.id}`}
                    className='size-8'
                  >
                    <MoreHorizontal className='size-4' aria-hidden='true' />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end' className='w-44'>
                  <DropdownMenuItem asChild>
                    <Link
                      to='/ecommerce/orders/$orderId'
                      params={{ orderId: order.id }}
                    >
                      View order detail
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={
                      order.orderStatus === 'delivered' ||
                      order.orderStatus === 'cancelled'
                    }
                    onSelect={() => {
                      const nextMap: Partial<Record<OrderStatus, OrderStatus>> =
                        {
                          pending: 'packed',
                          packed: 'shipped',
                          shipped: 'delivered',
                        }
                      const next = nextMap[order.orderStatus]
                      if (!next) return
                      setOrders((prev) =>
                        prev.map((o) =>
                          o.id === order.id ? { ...o, orderStatus: next } : o
                        )
                      )
                      toast.success(`${order.id} advanced to ${next}.`)
                    }}
                  >
                    Advance status
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={async () => {
                      await navigator.clipboard?.writeText(order.id)
                      toast.success(`Copied ${order.id}.`)
                    }}
                  >
                    <Copy className='size-3.5' aria-hidden='true' />
                    Copy order ID
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant='destructive'
                    disabled={order.orderStatus === 'cancelled'}
                    onSelect={() => {
                      setOrders((prev) =>
                        prev.map((o) =>
                          o.id === order.id
                            ? { ...o, orderStatus: 'cancelled' }
                            : o
                        )
                      )
                      toast.info(`Cancelled ${order.id}.`)
                    }}
                  >
                    Cancel order
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
      },
    ],
    []
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: tabOrders,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      columnVisibility,
      rowSelection,
      pagination,
    },
    enableRowSelection: true,
    globalFilterFn: (row, _columnId, filterValue) => {
      const q = String(filterValue ?? '').toLowerCase()
      if (!q) return true
      const o = row.original
      return (
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.items.some((item) => item.name.toLowerCase().includes(q))
      )
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  const filteredRows = table.getFilteredRowModel().rows

  const selectedTypes =
    (table.getColumn('orderType')?.getFilterValue() as
      | ('Sale' | 'Refund')[]
      | undefined) ?? []
  const selectedStatuses =
    (table.getColumn('orderStatus')?.getFilterValue() as
      | OrderStatus[]
      | undefined) ?? []

  const activeFilterCount =
    (globalFilter.trim() ? 1 : 0) +
    selectedTypes.length +
    selectedStatuses.length

  const toggleFacetValue = <T extends string>(
    columnId: string,
    current: T[],
    value: T
  ) => {
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    table
      .getColumn(columnId)
      ?.setFilterValue(next.length > 0 ? next : undefined)
    setPagination((p) => ({ ...p, pageIndex: 0 }))
  }

  const clearAllFilters = () => {
    setGlobalFilter('')
    setColumnFilters([])
    setPagination((p) => ({ ...p, pageIndex: 0 }))
  }

  const handleExport = () => {
    downloadCsv(
      'volum-orders-demo.csv',
      [
        'order_id',
        'product',
        'customer',
        'type',
        'date',
        'order_status',
        'payment_status',
        'total',
      ],
      filteredRows.map(({ original: o }) => [
        o.id,
        o.items[0]?.name ?? 'Custom Item',
        o.customer,
        o.orderType,
        o.date,
        o.orderStatus,
        o.paymentStatus,
        o.total,
      ])
    )
    toast.success(`Exported ${filteredRows.length} orders (CSV).`)
  }

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault()
    const total = Number(amount) || 0
    if (!customer.trim() || total <= 0) return
    const selectedProduct =
      INITIAL_PRODUCTS.find((p) => p.id === productId) ?? INITIAL_PRODUCTS[0]
    orderSeqRef.current += 1
    const nextOrder: EcommerceOrder = {
      id: `ORD-${orderSeqRef.current}`,
      customer: customer.trim(),
      email: email.trim() || 'buyer@example.com',
      phone: '+1 (415) 555-0100',
      address: '742 Howard St, San Francisco, CA 94105',
      date: '2026-12-16',
      orderType,
      items: [
        {
          sku: selectedProduct.sku,
          name: selectedProduct.name,
          qty: 1,
          unitPrice: total,
        },
      ],
      discount: 0,
      shipping: 0,
      tax: 0,
      total,
      orderStatus: 'pending',
      paymentStatus: orderType === 'Refund' ? 'refunded' : 'pending',
      paymentMethod: 'Visa ending in 4242',
      trackingId: `1Z 999 AA1 0123 ${orderSeqRef.current} 01`,
      timeline: {
        processing: 'Dec 16',
        shipped: 'Est. Dec 18',
        outForDelivery: 'Est. Dec 20',
        delivered: 'Est. Dec 22',
      },
      note: 'Manual draft order created from operator console.',
    }
    setOrders((prev) => [nextOrder, ...prev])
    setCustomer('')
    setEmail('')
    setCreateOpen(false)
    toast.success(`Created draft order ${nextOrder.id}.`)
  }

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <h1 className='text-lg font-semibold tracking-tight sm:text-xl'>
            Orders
          </h1>
          <div className='flex flex-wrap items-center gap-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={handleExport}
              className='h-9 gap-1.5'
            >
              <Download className='size-4' aria-hidden='true' />
              <span>Export</span>
            </Button>
            <Button
              ref={createTriggerRef}
              type='button'
              size='sm'
              onClick={() => setCreateOpen(true)}
              className='h-9 gap-1.5'
            >
              <Plus className='size-4' aria-hidden='true' />
              <span>Create order</span>
            </Button>
          </div>
        </div>

        <Card className='gap-0 overflow-hidden py-0 shadow-none'>
          <div className='grid sm:grid-cols-2 lg:grid-cols-4'>
            <div className='space-y-1.5 border-b p-5 sm:border-e lg:border-b-0'>
              <p className='text-sm text-muted-foreground'>Total orders</p>
              <p className='text-2xl font-bold tracking-tight tabular-nums'>
                {summary.total}
              </p>
              <p className='text-xs text-muted-foreground'>last 5 weeks</p>
            </div>
            <div className='space-y-1.5 border-b p-5 lg:border-e lg:border-b-0'>
              <p className='text-sm text-muted-foreground'>Pending</p>
              <p className='text-2xl font-bold tracking-tight tabular-nums'>
                {summary.pending}
              </p>
              <p className='text-xs text-muted-foreground'>
                awaiting fulfillment
              </p>
            </div>
            <div className='space-y-1.5 border-b p-5 sm:border-e sm:border-b-0'>
              <p className='text-sm text-muted-foreground'>Shipped</p>
              <p className='text-2xl font-bold tracking-tight tabular-nums'>
                {summary.shipped}
              </p>
              <p className='text-xs text-muted-foreground'>on the way</p>
            </div>
            <div className='space-y-1.5 p-5'>
              <p className='text-sm text-muted-foreground'>Revenue</p>
              <p className='text-2xl font-bold tracking-tight tabular-nums'>
                $
                {summary.revenue.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                })}
              </p>
              <p className='text-xs text-muted-foreground'>excluding refunds</p>
            </div>
          </div>
        </Card>

        <Card className='min-w-0 gap-0 overflow-hidden py-0 shadow-none'>
          <div className='flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3'>
            <div className='flex min-w-0 flex-wrap items-center gap-2'>
              <Tabs
                value={tab}
                onValueChange={(v) => {
                  setTab(v as OrderTabFilter)
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
              >
                <TabsList className='h-9 w-full justify-start overflow-x-auto sm:w-auto'>
                  <TabsTrigger value='all'>All</TabsTrigger>
                  <TabsTrigger value='pending'>Pending</TabsTrigger>
                  <TabsTrigger value='shipped'>Shipped</TabsTrigger>
                  <TabsTrigger value='delivered'>Delivered</TabsTrigger>
                  <TabsTrigger value='cancelled'>Cancelled</TabsTrigger>
                </TabsList>
              </Tabs>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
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
                <PopoverContent align='start' className='w-72 space-y-4 p-4'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='orders-filter-search' className='text-xs'>
                      Search
                    </Label>
                    <div className='relative'>
                      <Search
                        className='pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground'
                        aria-hidden='true'
                      />
                      <Input
                        id='orders-filter-search'
                        value={globalFilter}
                        onChange={(e) => {
                          setGlobalFilter(e.target.value)
                          setPagination((p) => ({ ...p, pageIndex: 0 }))
                        }}
                        placeholder='Order ID, product, customer...'
                        aria-label='Search orders'
                        className='h-8 ps-8 text-sm'
                      />
                    </div>
                  </div>

                  <div className='space-y-1.5'>
                    <p className='text-xs font-medium text-muted-foreground'>
                      Type
                    </p>
                    <div className='flex flex-wrap gap-1.5'>
                      {TYPE_OPTIONS.map((t) => {
                        const active = selectedTypes.includes(t)
                        return (
                          <Button
                            key={t}
                            type='button'
                            size='sm'
                            variant={active ? 'default' : 'outline'}
                            className='h-7 gap-1 px-2.5 text-xs'
                            onClick={() =>
                              toggleFacetValue('orderType', selectedTypes, t)
                            }
                          >
                            {active && (
                              <Check className='size-3' aria-hidden='true' />
                            )}
                            {t}
                          </Button>
                        )
                      })}
                    </div>
                  </div>

                  <div className='space-y-1.5'>
                    <p className='text-xs font-medium text-muted-foreground'>
                      Status
                    </p>
                    <div className='flex flex-wrap gap-1.5'>
                      {STATUS_OPTIONS.map((statusOption) => {
                        const active = selectedStatuses.includes(statusOption)
                        return (
                          <Button
                            key={statusOption}
                            type='button'
                            size='sm'
                            variant={active ? 'default' : 'outline'}
                            className='h-7 gap-1 px-2.5 text-xs'
                            onClick={() =>
                              toggleFacetValue(
                                'orderStatus',
                                selectedStatuses,
                                statusOption
                              )
                            }
                          >
                            {active && (
                              <Check className='size-3' aria-hidden='true' />
                            )}
                            {ORDER_STATUS_LABEL[statusOption]}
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
                      onClick={clearAllFilters}
                      className='h-8 w-full text-xs'
                    >
                      Reset filters
                    </Button>
                  )}
                </PopoverContent>
              </Popover>

              {activeFilterCount > 0 && (
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  onClick={clearAllFilters}
                  className='h-8 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground'
                >
                  <X className='size-3.5' aria-hidden='true' />
                  Clear ({activeFilterCount})
                </Button>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='h-9 gap-1.5'
                >
                  <Columns3 className='size-4' aria-hidden='true' />
                  <span>Columns</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-44'>
                <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {table
                  .getAllColumns()
                  .filter(
                    (col) =>
                      typeof col.accessorFn !== 'undefined' && col.getCanHide()
                  )
                  .map((col) => (
                    <DropdownMenuCheckboxItem
                      key={col.id}
                      checked={col.getIsVisible()}
                      onCheckedChange={(val) => col.toggleVisibility(!!val)}
                    >
                      {COLUMN_LABEL[col.id] ?? col.id}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {filteredRows.length === 0 ? (
            <div className='p-6'>
              <DataState
                variant='filtered-empty'
                title='No matching orders'
                description='Adjust your fulfillment tab, filters, or search query.'
                actionLabel='Show all orders'
                onAction={() => {
                  setTab('all')
                  clearAllFilters()
                }}
              />
            </div>
          ) : (
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader className='bg-muted/30'>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead
                          key={header.id}
                          className={cn(
                            header.id === 'select' && 'w-10 ps-4',
                            header.id === 'actions' && 'w-12 pe-4'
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
                      key={row.id}
                      data-state={row.getIsSelected() && 'selected'}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cn(
                            cell.column.id === 'select' && 'ps-4',
                            cell.column.id === 'actions' && 'pe-4'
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

          <div className='border-t px-4 py-3'>
            <DataTablePagination table={table} />
          </div>
        </Card>

        <TooltipProvider>
          <DataTableBulkActions table={table} entityName='order'>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-8 text-xs'
                  onClick={() => {
                    const nextMap: Partial<Record<OrderStatus, OrderStatus>> = {
                      pending: 'packed',
                      packed: 'shipped',
                      shipped: 'delivered',
                    }
                    const selectedIds = new Set(
                      table
                        .getFilteredSelectedRowModel()
                        .rows.map((r) => r.original.id)
                    )
                    setOrders((prev) =>
                      prev.map((o) => {
                        if (!selectedIds.has(o.id)) return o
                        const next = nextMap[o.orderStatus]
                        return next ? { ...o, orderStatus: next } : o
                      })
                    )
                    table.resetRowSelection()
                    toast.success(
                      `Advanced status for ${selectedIds.size} selected order(s).`
                    )
                  }}
                >
                  Advance selected
                </Button>
              </TooltipTrigger>
              <TooltipContent>Advance fulfillment status</TooltipContent>
            </Tooltip>
            <Tooltip>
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
                      'volum-selected-orders-demo.csv',
                      [
                        'order_id',
                        'customer',
                        'order_status',
                        'payment_status',
                        'total',
                      ],
                      rows.map((o) => [
                        o.id,
                        o.customer,
                        o.orderStatus,
                        o.paymentStatus,
                        o.total,
                      ])
                    )
                    table.resetRowSelection()
                    toast.success(`Exported ${rows.length} selected order(s).`)
                  }}
                >
                  <Download className='size-3.5' aria-hidden='true' />
                  Export selected
                </Button>
              </TooltipTrigger>
              <TooltipContent>Export selected rows CSV</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type='button'
                  size='sm'
                  variant='destructive'
                  className='h-8 text-xs'
                  onClick={() => {
                    const selectedIds = new Set(
                      table
                        .getFilteredSelectedRowModel()
                        .rows.map((r) => r.original.id)
                    )
                    setOrders((prev) =>
                      prev.map((o) =>
                        selectedIds.has(o.id)
                          ? { ...o, orderStatus: 'cancelled' }
                          : o
                      )
                    )
                    table.resetRowSelection()
                    toast.info(
                      `Cancelled ${selectedIds.size} selected order(s).`
                    )
                  }}
                >
                  Cancel selected
                </Button>
              </TooltipTrigger>
              <TooltipContent>Cancel selected orders</TooltipContent>
            </Tooltip>
          </DataTableBulkActions>
        </TooltipProvider>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent
            onCloseAutoFocus={(e) => {
              e.preventDefault()
              createTriggerRef.current?.focus()
            }}
          >
            <DialogHeader>
              <DialogTitle>Create manual order</DialogTitle>
              <DialogDescription>
                Add a new demo order entry with product, type, and total.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateOrder} className='space-y-4'>
              <div className='space-y-1.5'>
                <Label htmlFor='order-customer'>Customer name</Label>
                <Input
                  id='order-customer'
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  placeholder='Elena Rostova'
                  required
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='order-email'>Email</Label>
                <Input
                  id='order-email'
                  type='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder='elena@example.com'
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='order-product'>Product</Label>
                <Select
                  value={productId}
                  onValueChange={(nextId) => {
                    setProductId(nextId)
                    const prod = INITIAL_PRODUCTS.find((p) => p.id === nextId)
                    if (prod) setAmount(String(prod.price))
                  }}
                >
                  <SelectTrigger id='order-product'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INITIAL_PRODUCTS.slice(0, 7).map((prod) => (
                      <SelectItem key={prod.id} value={prod.id}>
                        {prod.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className='grid grid-cols-2 gap-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='order-type'>Order type</Label>
                  <Select
                    value={orderType}
                    onValueChange={(v) => setOrderType(v as 'Sale' | 'Refund')}
                  >
                    <SelectTrigger id='order-type'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='Sale'>Sale</SelectItem>
                      <SelectItem value='Refund'>Refund</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='order-amount'>Amount (USD)</Label>
                  <Input
                    id='order-amount'
                    type='number'
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button type='submit'>Create order</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
