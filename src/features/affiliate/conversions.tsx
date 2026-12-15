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
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { ChartCard } from '@/components/dashboard/chart-card'
import { PageHeader } from '@/components/dashboard/page-header'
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
    { id: 'date', desc: true },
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
    const totalAccrued = filtered.reduce((acc, row) => acc + row.commission, 0)
    const approvedAccrued = filtered
      .filter((row) => row.status === 'approved')
      .reduce((acc, row) => acc + row.commission, 0)
    const pendingAccrued = filtered
      .filter((row) => row.status === 'pending')
      .reduce((acc, row) => acc + row.commission, 0)
    return { totalAccrued, approvedAccrued, pendingAccrued }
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
          <button
            type='button'
            onClick={() => setSelectedConv(row.original)}
            className='font-medium text-primary hover:underline'
          >
            {row.original.id}
          </button>
        ),
      },
      {
        accessorKey: 'campaign',
        header: 'Campaign',
        cell: ({ row }) => (
          <div>
            <div className='font-medium'>{row.original.campaign}</div>
            <div className='text-xs text-muted-foreground'>
              {row.original.product}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'link',
        header: 'Link',
        cell: ({ row }) => (
          <span className='text-muted-foreground'>{row.original.link}</span>
        ),
      },
      {
        accessorKey: 'date',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Date' />
        ),
        cell: ({ row }) => (
          <span className='tabular-nums'>{row.original.date}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.status}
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
        <PageHeader
          title='Affiliate Conversions'
          description='Order-level commission audit across approved, pending, and reversed referrals.'
          actions={
            <>
              <Tabs
                value={windowTab}
                onValueChange={(v) => {
                  setWindowTab(v as 'all' | '7d' | '30d' | '90d')
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
              >
                <TabsList>
                  <TabsTrigger value='7d'>7d</TabsTrigger>
                  <TabsTrigger value='30d'>30d</TabsTrigger>
                  <TabsTrigger value='90d'>90d</TabsTrigger>
                  <TabsTrigger value='all'>All</TabsTrigger>
                </TabsList>
              </Tabs>
              <Button
                type='button'
                variant='outline'
                className='h-9 gap-1.5'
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
                Export
              </Button>
            </>
          }
        />

        <div className='grid gap-4 sm:grid-cols-3'>
          <Card className='shadow-none'>
            <CardContent className='pt-5'>
              <div className='text-xs text-muted-foreground'>
                Accrued Commission ({windowTab})
              </div>
              <div className='mt-1 text-xl font-bold tabular-nums'>
                ${summaryMetrics.totalAccrued.toFixed(2)}
              </div>
            </CardContent>
          </Card>
          <Card className='shadow-none'>
            <CardContent className='pt-5'>
              <div className='text-xs text-muted-foreground'>Approved</div>
              <div className='mt-1 text-xl font-bold tabular-nums'>
                ${summaryMetrics.approvedAccrued.toFixed(2)}
              </div>
            </CardContent>
          </Card>
          <Card className='shadow-none'>
            <CardContent className='pt-5'>
              <div className='text-xs text-muted-foreground'>
                Pending Review
              </div>
              <div className='mt-1 text-xl font-bold tabular-nums'>
                ${summaryMetrics.pendingAccrued.toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        <ChartCard
          title='Daily Accrued Commission'
          description={
            windowTab === '7d'
              ? '7-day commission payout accruals'
              : windowTab === '30d'
                ? '30-day weekly commission accruals'
                : windowTab === '90d'
                  ? '90-day monthly commission accruals'
                  : 'All-time accrued affiliate payouts'
          }
          caption='Bar chart of daily or periodic affiliate commissions'
        >
          <ResponsiveContainer width='100%' height={220}>
            <BarChart data={chartSeries}>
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
              <Bar
                isAnimationActive={false}
                dataKey='commission'
                name='Commission ($)'
                fill='var(--chart-1)'
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
            <CardTitle className='text-base font-semibold'>Orders</CardTitle>
            <div className='flex flex-wrap items-center gap-2'>
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
                placeholder='Search ID, brand, product, country...'
                aria-label='Search conversions'
                className='h-9 w-full sm:w-64'
              />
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
              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v)
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
              >
                <SelectTrigger
                  aria-label='Filter conversion status'
                  className='h-9 w-32'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All status</SelectItem>
                  <SelectItem value='approved'>Approved</SelectItem>
                  <SelectItem value='pending'>Pending</SelectItem>
                  <SelectItem value='reversed'>Reversed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className='space-y-4'>
            {table.getRowModel().rows.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No matching conversions'
                description='Try expanding your date window or clearing filters.'
                actionLabel='Reset filters'
                onAction={() => {
                  setWindowTab('all')
                  setQuery('')
                  setCampaignFilter('all')
                  setStatusFilter('all')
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

        <Sheet
          open={Boolean(selectedConv)}
          onOpenChange={() => setSelectedConv(null)}
        >
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Conversion {selectedConv?.id}</SheetTitle>
              <SheetDescription>
                {selectedConv?.campaign} · Attribution &amp; payout audit detail
              </SheetDescription>
            </SheetHeader>
            {selectedConv && (
              <dl className='mt-6 space-y-3 text-xs'>
                <div className='flex justify-between border-b pb-2'>
                  <dt className='text-muted-foreground'>Product</dt>
                  <dd className='font-medium'>{selectedConv.product}</dd>
                </div>
                <div className='flex justify-between border-b pb-2'>
                  <dt className='text-muted-foreground'>Tracking link</dt>
                  <dd className='font-medium'>{selectedConv.link}</dd>
                </div>
                <div className='flex justify-between border-b pb-2'>
                  <dt className='text-muted-foreground'>Buyer country</dt>
                  <dd>{selectedConv.country}</dd>
                </div>
                <div className='flex justify-between border-b pb-2'>
                  <dt className='text-muted-foreground'>Order total</dt>
                  <dd className='tabular-nums'>
                    ${selectedConv.orderTotal.toFixed(2)}
                  </dd>
                </div>
                <div className='flex justify-between border-b pb-2'>
                  <dt className='text-muted-foreground'>Accrued commission</dt>
                  <dd className='font-semibold text-emerald-600 tabular-nums'>
                    ${selectedConv.commission.toFixed(2)}
                  </dd>
                </div>
              </dl>
            )}
          </SheetContent>
        </Sheet>
      </Main>
    </>
  )
}
