import { useMemo, useState } from 'react'
import { endOfDay, parseISO, startOfDay } from 'date-fns'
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
import { Download, MoreHorizontal } from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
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
import { INITIAL_TRANSACTIONS, type PaymentTransaction } from './payment-data'

export function PaymentTransactions() {
  const [tab, setTab] = useState<'all' | 'latest' | 'upcoming'>('all')
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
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
  const [activeTx, setActiveTx] = useState<PaymentTransaction | null>(null)

  const preFiltered = useMemo(() => {
    return INITIAL_TRANSACTIONS.filter((tx) => {
      if (tab !== 'all' && tx.category !== tab) return false
      if (dateRange?.from) {
        const txDate = parseISO(tx.date)
        const minDate = startOfDay(dateRange.from)
        const maxDate = endOfDay(dateRange.to ?? dateRange.from)
        if (txDate < minDate || txDate > maxDate) return false
      }
      return true
    })
  }, [tab, dateRange])

  const columns = useMemo<ColumnDef<PaymentTransaction>[]>(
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
        accessorKey: 'counterparty',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Transaction' />
        ),
        cell: ({ row }) => {
          const tx = row.original
          return (
            <div>
              <div className='font-medium'>{tx.counterparty}</div>
              <div className='text-xs text-muted-foreground'>
                {tx.id} · {tx.reference} · {tx.method}
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'status',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => {
          const tx = row.original
          return (
            <StatusBadge
              label={tx.status}
              tone={
                tx.status === 'settled'
                  ? 'success'
                  : tx.status === 'failed'
                    ? 'failed'
                    : tx.status === 'scheduled'
                      ? 'neutral'
                      : 'processing'
              }
            />
          )
        },
        filterFn: (row, id, value) => value.includes(row.getValue(id)),
      },
      {
        accessorKey: 'currency',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Currency' />
        ),
        filterFn: (row, id, value) => value.includes(row.getValue(id)),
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
        cell: ({ row }) => {
          const tx = row.original
          return (
            <div className='text-end font-semibold text-nowrap tabular-nums'>
              {tx.direction === 'in' ? '+' : '-'}
              {tx.amount.toLocaleString('en-US', {
                minimumFractionDigits: 2,
              })}{' '}
              {tx.currency}
            </div>
          )
        },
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
        id: 'actions',
        enableHiding: false,
        cell: ({ row }) => {
          const tx = row.original
          return (
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  aria-label={`Open menu for ${tx.id}`}
                  className='size-8'
                >
                  <MoreHorizontal className='size-4' aria-hidden='true' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-40'>
                <DropdownMenuItem onSelect={() => setActiveTx(tx)}>
                  Inspect details
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={async () => {
                    await navigator.clipboard?.writeText(tx.reference)
                    toast.success(`Copied ${tx.reference}.`)
                  }}
                >
                  Copy reference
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
    data: preFiltered,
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
    globalFilterFn: (row, _id, val) => {
      const q = String(val ?? '').toLowerCase()
      if (!q) return true
      const tx = row.original
      return (
        tx.id.toLowerCase().includes(q) ||
        tx.counterparty.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q) ||
        tx.method.toLowerCase().includes(q)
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

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <PageHeader
          title='Transactions'
          description='Complete ledger of settled payouts, incoming wires, and upcoming scheduled clearing.'
          actions={
            <>
              <DateRangePicker
                value={dateRange}
                onChange={(range) => {
                  setDateRange(range)
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
              />
              <Button
                type='button'
                variant='outline'
                className='h-9 gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-payment-transactions-demo.csv',
                    [
                      'id',
                      'counterparty',
                      'reference',
                      'currency',
                      'amount',
                      'status',
                      'date',
                    ],
                    filteredRows.map(({ original: t }) => [
                      t.id,
                      t.counterparty,
                      t.reference,
                      t.currency,
                      t.direction === 'out' ? -t.amount : t.amount,
                      t.status,
                      t.date,
                    ])
                  )
                  toast.success(
                    `Exported ${filteredRows.length} transactions (CSV).`
                  )
                }}
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
            </>
          }
        />

        <Card className='min-w-0 shadow-none'>
          <CardContent className='space-y-4 pt-6'>
            <Tabs
              value={tab}
              onValueChange={(v) => {
                setTab(v as 'all' | 'latest' | 'upcoming')
                setPagination((p) => ({ ...p, pageIndex: 0 }))
              }}
            >
              <TabsList>
                <TabsTrigger value='all'>All</TabsTrigger>
                <TabsTrigger value='latest'>Latest</TabsTrigger>
                <TabsTrigger value='upcoming'>Upcoming</TabsTrigger>
              </TabsList>
            </Tabs>

            <DataTableToolbar
              table={table}
              searchPlaceholder='Search counterparty or ref...'
              filters={[
                {
                  columnId: 'status',
                  title: 'Filters',
                  options: [
                    { label: 'Settled', value: 'settled' },
                    { label: 'Processing', value: 'processing' },
                    { label: 'Scheduled', value: 'scheduled' },
                    { label: 'Failed', value: 'failed' },
                  ],
                },
                {
                  columnId: 'currency',
                  title: 'Currency',
                  options: [
                    { label: 'USD', value: 'USD' },
                    { label: 'EUR', value: 'EUR' },
                    { label: 'GBP', value: 'GBP' },
                  ],
                },
              ]}
            />

            {filteredRows.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No matching transactions'
                description='Adjust date range, filters, or search keywords to locate ledger entries.'
                actionLabel='Reset filters'
                onAction={() => {
                  setTab('all')
                  setDateRange(undefined)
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
              <DataTableBulkActions table={table} entityName='transaction'>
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
                          'volum-selected-transactions-demo.csv',
                          [
                            'id',
                            'counterparty',
                            'reference',
                            'currency',
                            'amount',
                            'status',
                            'date',
                          ],
                          rows.map((t) => [
                            t.id,
                            t.counterparty,
                            t.reference,
                            t.currency,
                            t.direction === 'out' ? -t.amount : t.amount,
                            t.status,
                            t.date,
                          ])
                        )
                        table.resetRowSelection()
                        toast.success(
                          `Exported ${rows.length} selected transaction(s).`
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
                      variant='outline'
                      className='h-8 text-xs'
                      onClick={async () => {
                        const refs = table
                          .getFilteredSelectedRowModel()
                          .rows.map((r) => r.original.reference)
                        await navigator.clipboard?.writeText(refs.join(', '))
                        table.resetRowSelection()
                        toast.success(
                          `Copied ${refs.length} transaction reference(s).`
                        )
                      }}
                    >
                      Copy references
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Copy selected references</TooltipContent>
                </Tooltip>
              </DataTableBulkActions>
            </TooltipProvider>
          </CardContent>
        </Card>

        <Dialog open={Boolean(activeTx)} onOpenChange={() => setActiveTx(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Transaction {activeTx?.id}</DialogTitle>
              <DialogDescription className='sr-only'>
                Inspect counterparty, payment method, and settlement details.
              </DialogDescription>
            </DialogHeader>
            {activeTx && (
              <dl className='grid grid-cols-2 gap-3 text-sm'>
                <dt className='text-muted-foreground'>Counterparty</dt>
                <dd className='font-medium'>{activeTx.counterparty}</dd>
                <dt className='text-muted-foreground'>Reference</dt>
                <dd>{activeTx.reference}</dd>
                <dt className='text-muted-foreground'>Method</dt>
                <dd>{activeTx.method}</dd>
                <dt className='text-muted-foreground'>Date</dt>
                <dd>{activeTx.date}</dd>
                <dt className='text-muted-foreground'>Amount</dt>
                <dd className='font-semibold tabular-nums'>
                  {activeTx.direction === 'in' ? '+' : '-'}
                  {activeTx.amount.toFixed(2)} {activeTx.currency}
                </dd>
              </dl>
            )}
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
