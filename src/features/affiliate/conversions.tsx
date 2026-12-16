import { useMemo, useState } from 'react'
import { parseISO, subDays } from 'date-fns'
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
import { Download } from 'lucide-react'
import {
  Area,
  AreaChart,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { AFFILIATE_CONVERSIONS, AFFILIATE_SERIES } from './affiliate-data'

type ConversionRow = (typeof AFFILIATE_CONVERSIONS)[number]
const ANCHOR_DATE = new Date(2026, 11, 15)

export function AffiliateConversions() {
  const [windowTab, setWindowTab] = useState<'all' | '7d' | '30d' | '90d'>(
    'all'
  )
  const [query, setQuery] = useState('')
  const [campaignFilter, setCampaignFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'id', desc: false },
  ])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })
  const [selectedConv, setSelectedConv] = useState<ConversionRow | null>(null)

  const campaigns = useMemo(
    () => Array.from(new Set(AFFILIATE_CONVERSIONS.map((c) => c.campaign))),
    []
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const cutoff =
      windowTab === 'all'
        ? null
        : subDays(
            ANCHOR_DATE,
            windowTab === '7d' ? 7 : windowTab === '30d' ? 30 : 90
          )
    return AFFILIATE_CONVERSIONS.filter((row) => {
      if (cutoff && parseISO(row.date) < cutoff) return false
      if (statusFilter !== 'all' && row.status !== statusFilter) return false
      if (campaignFilter !== 'all' && row.campaign !== campaignFilter)
        return false
      return (
        !q ||
        row.campaign.toLowerCase().includes(q) ||
        row.link.toLowerCase().includes(q) ||
        row.product.toLowerCase().includes(q) ||
        row.country.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q)
      )
    })
  }, [windowTab, query, campaignFilter, statusFilter])

  const summaryMetrics = useMemo(() => {
    const totalSales = filtered.reduce((acc, row) => acc + row.orderTotal, 0)
    const totalAccrued = filtered.reduce((acc, row) => acc + row.commission, 0)
    const approvedAccrued = filtered
      .filter((row) => row.status === 'approved')
      .reduce((acc, row) => acc + row.commission, 0)
    const pendingAccrued = filtered
      .filter((row) => row.status === 'pending')
      .reduce((acc, row) => acc + row.commission, 0)
    const reversedCount = filtered.filter((r) => r.status === 'reversed').length
    const avgComm = filtered.length ? totalAccrued / filtered.length : 0
    const refundRate = filtered.length
      ? ((reversedCount / filtered.length) * 100).toFixed(1)
      : '0.0'
    return {
      totalSales,
      totalAccrued,
      approvedAccrued,
      pendingAccrued,
      avgComm,
      refundRate,
    }
  }, [filtered])

  const chartSeries = useMemo(() => {
    if (windowTab === '7d') return AFFILIATE_SERIES
    if (windowTab === '30d') {
      return [
        { day: 'Week 1', commission: 1480 },
        { day: 'Week 2', commission: 1920 },
        { day: 'Week 3', commission: 2340 },
        { day: 'Week 4', commission: 4150 },
      ]
    }
    if (windowTab === '90d') {
      return [
        { day: 'Oct', commission: 6420 },
        { day: 'Nov', commission: 8890 },
        { day: 'Dec', commission: 9890 },
      ]
    }
    return [
      { day: 'Oct', commission: 6420 },
      { day: 'Nov', commission: 8890 },
      { day: 'Dec 1–7', commission: 4740 },
      { day: 'Dec 8–14', commission: 4150 },
    ]
  }, [windowTab])

  const columns = useMemo<ColumnDef<ConversionRow>[]>(
    () => [
      {
        accessorKey: 'id',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Order' />
        ),
        cell: ({ row }) => (
          <div>
            <button
              type='button'
              onClick={() => setSelectedConv(row.original)}
              className='font-medium text-foreground hover:underline'
            >
              {row.original.id}
            </button>
            <div className='text-xs text-muted-foreground tabular-nums'>
              {row.original.date}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'product',
        header: 'Product',
        cell: ({ row }) => (
          <div>
            <div className='font-medium'>{row.original.product}</div>
            <div className='text-xs text-muted-foreground'>
              {row.original.campaign}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'link',
        header: 'Link',
        cell: ({ row }) => (
          <div>
            <div className='font-mono'>{row.original.slug}</div>
            <div className='text-xs text-muted-foreground'>
              {row.original.channel}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'country',
        header: 'Country',
        cell: ({ row }) => (
          <div className='flex items-center gap-1.5'>
            <span className='font-mono text-xs text-muted-foreground'>
              {row.original.countryCode}
            </span>
            <span>{row.original.country}</span>
          </div>
        ),
      },
      {
        accessorKey: 'customer',
        header: 'Customer',
      },
      {
        accessorKey: 'orderTotal',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Order value'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='text-end tabular-nums'>
            ${row.original.orderTotal.toFixed(2)}
          </div>
        ),
      },
      {
        accessorKey: 'commission',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Commission'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='text-end font-semibold tabular-nums'>
            ${row.original.commission.toFixed(2)}
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <StatusBadge
            label={
              row.original.status.charAt(0).toUpperCase() +
              row.original.status.slice(1)
            }
            tone={
              row.original.status === 'approved'
                ? 'success'
                : row.original.status === 'pending'
                  ? 'warning'
                  : 'failed'
            }
          />
        ),
      },
    ],
    []
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Conversions</h1>
            <p className='text-xs text-muted-foreground'>
              Every order from your links, with the commission earned and payout
              settlement status.
            </p>
          </div>
          <Button
            type='button'
            variant='outline'
            className='h-9 gap-1.5 self-start sm:self-auto'
            onClick={() => {
              downloadCsv(
                'volum-affiliate-conversions-demo.csv',
                [
                  'id',
                  'campaign',
                  'product',
                  'link',
                  'country',
                  'order_usd',
                  'commission_usd',
                  'status',
                  'date',
                ],
                filtered.map((r) => [
                  r.id,
                  r.campaign,
                  r.product,
                  r.link,
                  r.country,
                  r.orderTotal,
                  r.commission,
                  r.status,
                  r.date,
                ])
              )
              toast.success(
                `Exported ${filtered.length} conversion rows (CSV).`
              )
            }}
          >
            <Download className='size-4' aria-hidden='true' />
            Export CSV
          </Button>
        </div>

        <Card className='py-0 shadow-none'>
          <div className='grid divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-5'>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>Orders</div>
              <div className='text-2xl font-bold tabular-nums'>
                {filtered.length}
              </div>
              <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                +30.2% vs previous window
              </div>
            </div>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>Sales</div>
              <div className='text-2xl font-bold tabular-nums'>
                ${summaryMetrics.totalSales.toLocaleString('en-US')}
              </div>
              <div className='text-xs text-muted-foreground'>
                Approved: ${summaryMetrics.approvedAccrued.toFixed(2)}
              </div>
            </div>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>
                Accrued Commission ({windowTab})
              </div>
              <div className='text-2xl font-bold tabular-nums'>
                ${summaryMetrics.totalAccrued.toFixed(2)}
              </div>
              <div className='text-xs text-muted-foreground'>
                Pending: ${summaryMetrics.pendingAccrued.toFixed(2)}
              </div>
            </div>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>
                Avg. commission
              </div>
              <div className='text-2xl font-bold tabular-nums'>
                ${summaryMetrics.avgComm.toFixed(2)}
              </div>
              <div className='text-xs text-muted-foreground'>
                Per qualified referral order
              </div>
            </div>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>Refund rate</div>
              <div className='text-2xl font-bold tabular-nums'>
                {summaryMetrics.refundRate}%
              </div>
              <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                Within 30-day audit guarantee
              </div>
            </div>
          </div>
        </Card>

        <Card className='shadow-none'>
          <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-2'>
            <div>
              <CardTitle className='text-base font-semibold'>
                Commission by day
              </CardTitle>
              <CardDescription className='text-xs'>
                Earned commission across{' '}
                {windowTab === 'all' ? 'all periods' : `the last ${windowTab}`},
                excluding reversed orders.
              </CardDescription>
            </div>
            <div className='text-end'>
              <div className='text-lg font-bold tabular-nums'>
                ${summaryMetrics.totalAccrued.toFixed(2)}
              </div>
              <div className='text-xs text-muted-foreground'>
                {filtered.length} matching orders
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className='h-56 w-full'>
              <ResponsiveContainer width='100%' height='100%'>
                <AreaChart data={chartSeries}>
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
                    tickFormatter={(v) => `$${v}`}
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
                    type='monotone'
                    isAnimationActive={false}
                    dataKey='commission'
                    name='Commission ($)'
                    stroke='var(--foreground)'
                    strokeWidth={2}
                    fill='var(--foreground)'
                    fillOpacity={0.08}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className='shadow-none'>
          <CardHeader className='space-y-4'>
            <div>
              <CardTitle className='text-base font-semibold'>Orders</CardTitle>
              <CardDescription className='text-xs'>
                Commissions stay pending during the return window, then settle
                automatically on the 1st of the month.
              </CardDescription>
            </div>

            <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
              <div className='flex flex-wrap items-center gap-2'>
                <Tabs
                  value={windowTab}
                  onValueChange={(v) => {
                    setWindowTab(v as 'all' | '7d' | '30d' | '90d')
                    setPagination((p) => ({ ...p, pageIndex: 0 }))
                  }}
                >
                  <TabsList className='h-9'>
                    <TabsTrigger value='7d' className='h-8 text-xs'>
                      7d
                    </TabsTrigger>
                    <TabsTrigger value='30d' className='h-8 text-xs'>
                      30d
                    </TabsTrigger>
                    <TabsTrigger value='90d' className='h-8 text-xs'>
                      90d
                    </TabsTrigger>
                    <TabsTrigger value='all' className='h-8 text-xs'>
                      All
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <Select
                  value={statusFilter}
                  onValueChange={(v) => {
                    setStatusFilter(v)
                    setPagination((p) => ({ ...p, pageIndex: 0 }))
                  }}
                >
                  <SelectTrigger
                    aria-label='Filter conversion status'
                    className='h-9 w-36'
                  >
                    <SelectValue placeholder='All statuses' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All statuses</SelectItem>
                    <SelectItem value='approved'>Approved</SelectItem>
                    <SelectItem value='pending'>Pending</SelectItem>
                    <SelectItem value='reversed'>Reversed</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={campaignFilter}
                  onValueChange={(v) => {
                    setCampaignFilter(v)
                    setPagination((p) => ({ ...p, pageIndex: 0 }))
                  }}
                >
                  <SelectTrigger
                    aria-label='Filter conversion campaign'
                    className='h-9 w-44'
                  >
                    <SelectValue placeholder='All campaigns' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All campaigns</SelectItem>
                    {campaigns.map((camp) => (
                      <SelectItem key={camp} value={camp}>
                        {camp}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
                placeholder='Search order, product or country...'
                aria-label='Search affiliate conversions'
                className='h-9 w-full lg:w-64'
              />
            </div>
          </CardHeader>

          <CardContent className='space-y-4 px-0'>
            {filtered.length === 0 ? (
              <div className='px-6'>
                <DataState
                  variant='filtered-empty'
                  title='No matching conversions'
                  description='Reset filters to inspect all referral conversion records.'
                  actionLabel='Show all conversions'
                  onAction={() => {
                    setWindowTab('all')
                    setCampaignFilter('all')
                    setStatusFilter('all')
                    setQuery('')
                  }}
                />
              </div>
            ) : (
              <div className='overflow-x-auto border-t'>
                <Table>
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <TableHead
                            key={header.id}
                            className={cn(
                              'px-1.5',
                              header.id === 'id' && 'ps-4',
                              header.id === 'status' && 'pe-4'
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
                      <TableRow key={row.id}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            className={cn(
                              'px-1.5',
                              cell.column.id === 'id' && 'ps-4',
                              cell.column.id === 'status' && 'pe-4'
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

            <div className='px-6'>
              <DataTablePagination table={table} />
            </div>
          </CardContent>
        </Card>

        <Sheet
          open={Boolean(selectedConv)}
          onOpenChange={() => setSelectedConv(null)}
        >
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Conversion {selectedConv?.id}</SheetTitle>
              <SheetDescription>
                Referral attribution and settlement details.
              </SheetDescription>
            </SheetHeader>
            {selectedConv && (
              <div className='mt-6 space-y-3 text-sm'>
                <div className='rounded-lg border p-3'>
                  <div className='text-xs text-muted-foreground'>Product</div>
                  <div className='font-semibold'>{selectedConv.product}</div>
                </div>
                <div className='grid grid-cols-2 gap-2 text-xs'>
                  <div className='rounded-lg border p-3'>
                    <span className='text-muted-foreground'>Campaign</span>
                    <div className='mt-0.5 font-semibold'>
                      {selectedConv.campaign}
                    </div>
                  </div>
                  <div className='rounded-lg border p-3'>
                    <span className='text-muted-foreground'>Commission</span>
                    <div className='mt-0.5 font-semibold tabular-nums'>
                      ${selectedConv.commission.toFixed(2)}
                    </div>
                  </div>
                </div>
                <div className='rounded-lg border p-3 text-xs'>
                  <span className='text-muted-foreground'>Attribution URL</span>
                  <div className='mt-0.5 font-medium'>{selectedConv.link}</div>
                </div>
                <div className='rounded-lg border p-3 text-xs'>
                  <span className='text-muted-foreground'>Buyer Geo</span>
                  <div className='mt-0.5 font-medium'>
                    {selectedConv.country}
                  </div>
                </div>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </Main>
    </>
  )
}
