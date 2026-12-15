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
import { Download, MoreHorizontal, Package, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  type EcommerceOrder,
  INITIAL_ORDERS,
  type OrderStatus,
  type PaymentStatus,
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

const PAY_TONE: Record<PaymentStatus, 'success' | 'warning' | 'neutral'> = {
  paid: 'success',
  pending: 'warning',
  refunded: 'neutral',
}

type OrderTabFilter = 'all' | 'pending' | 'shipped' | 'delivered' | 'cancelled'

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
  const [amount, setAmount] = useState('149')
  const orderSeqRef = useRef(4900)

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
      .filter((o) => o.orderStatus !== 'cancelled')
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
            aria-label='Select row'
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
            className='font-medium hover:underline'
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
          const totalQty = row.original.items.reduce((a, b) => a + b.qty, 0)
          return (
            <div className='flex items-center gap-2.5'>
              <span
                aria-hidden='true'
                className='flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-muted-foreground'
              >
                <Package className='size-4' />
              </span>
              <div className='min-w-0'>
                <p className='max-w-48 truncate font-medium'>
                  {lead?.name ?? 'Custom Item'}
                </p>
                <p className='text-xs text-muted-foreground'>
                  {totalQty} item{totalQty > 1 ? 's' : ''}
                </p>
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
          <div>
            <div className='font-medium'>{row.original.customer}</div>
            <div className='text-xs text-muted-foreground'>
              {row.original.email}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'paymentStatus',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Payment' />
        ),
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.paymentStatus}
            tone={PAY_TONE[row.original.paymentStatus]}
          />
        ),
        filterFn: (row, id, val) => val.includes(row.getValue(id)),
      },
      {
        accessorKey: 'total',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Price'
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
        accessorKey: 'date',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Date' />
        ),
        cell: ({ row }) => (
          <span className='text-nowrap text-muted-foreground tabular-nums'>
            {row.original.date}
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
            label={row.original.orderStatus}
            tone={ORDER_TONE[row.original.orderStatus]}
          />
        ),
        filterFn: (row, id, val) => val.includes(row.getValue(id)),
      },
      {
        id: 'actions',
        enableHiding: false,
        cell: ({ row }) => {
          const order = row.original
          return (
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
                    const nextMap: Partial<Record<OrderStatus, OrderStatus>> = {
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

  const handleExport = () => {
    downloadCsv(
      'volum-orders-demo.csv',
      [
        'order_id',
        'product',
        'customer',
        'date',
        'order_status',
        'payment_status',
        'total',
      ],
      filteredRows.map(({ original: o }) => [
        o.id,
        o.items[0]?.name ?? 'Custom Item',
        o.customer,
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
    orderSeqRef.current += 1
    const nextOrder: EcommerceOrder = {
      id: `ORD-${orderSeqRef.current}`,
      customer: customer.trim(),
      email: email.trim() || 'buyer@example.com',
      phone: '+1 (415) 555-0100',
      address: 'Demo fulfillment address',
      date: '2026-12-15',
      items: [
        {
          sku: 'VLM-SND-101',
          name: 'Studio Wireless ANC Headphones',
          qty: 1,
          unitPrice: total,
        },
      ],
      shipping: 0,
      tax: 0,
      total,
      orderStatus: 'pending',
      paymentStatus: 'pending',
      trackingId: 'TRK-PENDING',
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
        <PageHeader
          title='Orders'
          description='Track fulfillment stages separately from settlement status.'
          actions={
            <>
              <Button
                type='button'
                variant='outline'
                onClick={handleExport}
                className='h-9 gap-1.5'
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
              <Button
                type='button'
                onClick={() => setCreateOpen(true)}
                className='h-9 gap-1.5'
              >
                <Plus className='size-4' aria-hidden='true' />
                Create order
              </Button>
            </>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          <Card className='shadow-none'>
            <CardHeader className='pb-1'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Total orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold tabular-nums'>
                {summary.total}
              </div>
              <p className='text-xs text-muted-foreground'>Last 5 weeks</p>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='pb-1'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold tabular-nums'>
                {summary.pending}
              </div>
              <p className='text-xs text-muted-foreground'>
                Awaiting fulfillment
              </p>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='pb-1'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Shipped
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold tabular-nums'>
                {summary.shipped}
              </div>
              <p className='text-xs text-muted-foreground'>On the way</p>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='pb-1'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold tabular-nums'>
                $
                {summary.revenue.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                })}
              </div>
              <p className='text-xs text-muted-foreground'>Excluding refunds</p>
            </CardContent>
          </Card>
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardContent className='space-y-4 pt-6'>
            <Tabs
              value={tab}
              onValueChange={(v) => {
                setTab(v as OrderTabFilter)
                setPagination((p) => ({ ...p, pageIndex: 0 }))
              }}
            >
              <TabsList className='w-full justify-start overflow-x-auto sm:w-auto'>
                <TabsTrigger value='all'>All</TabsTrigger>
                <TabsTrigger value='pending'>Pending</TabsTrigger>
                <TabsTrigger value='shipped'>Shipped</TabsTrigger>
                <TabsTrigger value='delivered'>Delivered</TabsTrigger>
                <TabsTrigger value='cancelled'>Cancelled</TabsTrigger>
              </TabsList>
            </Tabs>

            <DataTableToolbar
              table={table}
              searchPlaceholder='Search order, product, buyer...'
              filters={[
                {
                  columnId: 'orderStatus',
                  title: 'Filters',
                  options: [
                    { label: 'Pending', value: 'pending' },
                    { label: 'Packed', value: 'packed' },
                    { label: 'Shipped', value: 'shipped' },
                    { label: 'Delivered', value: 'delivered' },
                    { label: 'Cancelled', value: 'cancelled' },
                  ],
                },
                {
                  columnId: 'paymentStatus',
                  title: 'Payment',
                  options: [
                    { label: 'Paid', value: 'paid' },
                    { label: 'Pending', value: 'pending' },
                    { label: 'Refunded', value: 'refunded' },
                  ],
                },
              ]}
            />

            {filteredRows.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No matching orders'
                description='Adjust your fulfillment tab, filters, or search query.'
                actionLabel='Show all orders'
                onAction={() => {
                  setTab('all')
                  setGlobalFilter('')
                  setColumnFilters([])
                }}
              />
            ) : (
              <div className='overflow-x-auto rounded-md border'>
                <Table>
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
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
              <DataTableBulkActions table={table} entityName='order'>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-8 text-xs'
                      onClick={() => {
                        const nextMap: Partial<
                          Record<OrderStatus, OrderStatus>
                        > = {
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
                        toast.success(
                          `Exported ${rows.length} selected order(s).`
                        )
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
          </CardContent>
        </Card>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create manual order</DialogTitle>
              <DialogDescription className='sr-only'>
                Create a demo order entry with customer and settlement totals.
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
