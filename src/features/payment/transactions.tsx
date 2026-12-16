import { useMemo, useRef, useState } from 'react'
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
import {
  Check,
  Columns3,
  Download,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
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
  type CurrencyCode,
  INITIAL_TRANSACTIONS,
  type PaymentTransaction,
  formatPaymentDate,
} from './payment-data'

const STATUS_BADGE: Record<
  PaymentTransaction['status'],
  { label: string; tone: StatusTone }
> = {
  settled: { label: 'Completed', tone: 'success' },
  processing: { label: 'Pending', tone: 'warning' },
  scheduled: { label: 'Scheduled', tone: 'neutral' },
  failed: { label: 'Failed', tone: 'failed' },
}

const STATUS_FACETS: PaymentTransaction['status'][] = [
  'settled',
  'processing',
  'scheduled',
  'failed',
]

const CURRENCY_FACETS: CurrencyCode[] = ['USD', 'EUR', 'GBP']

const COLUMN_LABELS: Record<string, string> = {
  counterparty: 'Transaction',
  status: 'Status',
  currency: 'Currency',
  amount: 'Amount',
  date: 'Date',
}

export function PaymentTransactions() {
  const [tab, setTab] = useState<'latest' | 'upcoming' | 'all'>('latest')
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => ({
    from: new Date(2026, 10, 18),
    to: new Date(2026, 11, 22),
  }))
  const [globalFilter, setGlobalFilter] = useState('')
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'date', desc: true },
  ])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    currency: false,
  })
  const [rowSelection, setRowSelection] = useState({})
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })
  const [activeTx, setActiveTx] = useState<PaymentTransaction | null>(null)
  const lastMenuTriggerRef = useRef<HTMLButtonElement | null>(null)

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
            aria-label={`Select ${row.original.id}`}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'counterparty',
        header: 'Transaction',
        cell: ({ row }) => {
          const tx = row.original
          return (
            <div className='min-w-0'>
              <div className='font-medium'>{tx.counterparty}</div>
              <div className='text-xs text-muted-foreground'>
                {tx.id} · {tx.method}
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const badge = STATUS_BADGE[row.original.status]
          return <StatusBadge label={badge.label} tone={badge.tone} />
        },
        filterFn: (row, id, value) =>
          Array.isArray(value) && value.includes(row.getValue(id)),
      },
      {
        accessorKey: 'currency',
        header: 'Currency',
        filterFn: (row, id, value) =>
          Array.isArray(value) && value.includes(row.getValue(id)),
      },
      {
        accessorKey: 'amount',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Amount' />
        ),
        cell: ({ row }) => {
          const tx = row.original
          return (
            <div
              className={cn(
                'font-semibold whitespace-nowrap tabular-nums',
                tx.direction === 'in'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              )}
            >
              {tx.direction === 'in' ? '+' : '-'}
              {tx.amount.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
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
            {formatPaymentDate(row.original.date)}
          </span>
        ),
      },
      {
        id: 'actions',
        enableHiding: false,
        cell: ({ row }) => {
          const tx = row.original
          return (
            <div className='text-end'>
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    aria-label={`Open menu for ${tx.id}`}
                    onClick={(e) => {
                      lastMenuTriggerRef.current = e.currentTarget
                    }}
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
            </div>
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

  const selectedStatuses =
    (table.getColumn('status')?.getFilterValue() as
      | PaymentTransaction['status'][]
      | undefined) ?? []
  const selectedCurrencies =
    (table.getColumn('currency')?.getFilterValue() as
      | CurrencyCode[]
      | undefined) ?? []

  const activeFilterCount =
    (globalFilter.trim() ? 1 : 0) +
    selectedStatuses.length +
    selectedCurrencies.length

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

  const clearFilters = () => {
    setGlobalFilter('')
    setColumnFilters([])
    setPagination((p) => ({ ...p, pageIndex: 0 }))
  }

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <h1 className='text-xl font-bold tracking-tight sm:text-2xl'>
            Transactions
          </h1>
          <div className='flex flex-wrap items-center gap-2'>
            <DateRangePicker
              value={dateRange}
              onChange={(range) => {
                setDateRange(range)
                setPagination((p) => ({ ...p, pageIndex: 0 }))
              }}
            />
            <Button
              type='button'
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
              <span>Export</span>
            </Button>
          </div>
        </div>

        <Tabs
          value={tab}
          onValueChange={(v) => {
            setTab(v as 'latest' | 'upcoming' | 'all')
            setPagination((p) => ({ ...p, pageIndex: 0 }))
          }}
        >
          <TabsList className='h-9'>
            <TabsTrigger value='latest'>Latest</TabsTrigger>
            <TabsTrigger value='upcoming'>Upcoming</TabsTrigger>
            <TabsTrigger value='all'>All</TabsTrigger>
          </TabsList>
        </Tabs>

        <Card className='min-w-0 gap-0 overflow-hidden py-0 shadow-none'>
          <div className='flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3'>
            <div className='flex flex-wrap items-center gap-2'>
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
                <PopoverContent align='start' className='w-72 space-y-4 p-4'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='tx-filter-search' className='text-xs'>
                      Search
                    </Label>
                    <div className='relative'>
                      <Search
                        className='pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground'
                        aria-hidden='true'
                      />
                      <Input
                        id='tx-filter-search'
                        value={globalFilter}
                        onChange={(e) => {
                          setGlobalFilter(e.target.value)
                          setPagination((p) => ({ ...p, pageIndex: 0 }))
                        }}
                        placeholder='Counterparty, ref, method...'
                        aria-label='Search transactions'
                        className='h-8 ps-8 text-sm'
                      />
                    </div>
                  </div>

                  <div className='space-y-1.5'>
                    <p className='text-xs font-medium text-muted-foreground'>
                      Status
                    </p>
                    <div className='flex flex-wrap gap-1.5'>
                      {STATUS_FACETS.map((statusOption) => {
                        const active = selectedStatuses.includes(statusOption)
                        return (
                          <Button
                            key={statusOption}
                            type='button'
                            size='sm'
                            variant={active ? 'default' : 'outline'}
                            className='h-8 gap-1 px-2.5 text-xs'
                            onClick={() =>
                              toggleFacetValue(
                                'status',
                                selectedStatuses,
                                statusOption
                              )
                            }
                          >
                            {active && (
                              <Check className='size-3' aria-hidden='true' />
                            )}
                            {STATUS_BADGE[statusOption].label}
                          </Button>
                        )
                      })}
                    </div>
                  </div>

                  <div className='space-y-1.5'>
                    <p className='text-xs font-medium text-muted-foreground'>
                      Currency
                    </p>
                    <div className='flex flex-wrap gap-1.5'>
                      {CURRENCY_FACETS.map((curr) => {
                        const active = selectedCurrencies.includes(curr)
                        return (
                          <Button
                            key={curr}
                            type='button'
                            size='sm'
                            variant={active ? 'default' : 'outline'}
                            className='h-8 gap-1 px-2.5 text-xs'
                            onClick={() =>
                              toggleFacetValue(
                                'currency',
                                selectedCurrencies,
                                curr
                              )
                            }
                          >
                            {active && (
                              <Check className='size-3' aria-hidden='true' />
                            )}
                            {curr}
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
                      onClick={clearFilters}
                      className='h-8 w-full text-xs'
                    >
                      Clear filters
                    </Button>
                  )}
                </PopoverContent>
              </Popover>

              {activeFilterCount > 0 && (
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  onClick={clearFilters}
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
                      {COLUMN_LABELS[col.id] ?? col.id}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {filteredRows.length === 0 ? (
            <div className='p-6'>
              <DataState
                variant='filtered-empty'
                title='No matching transactions'
                description='Adjust date range, filters, or search keywords to locate ledger entries.'
                actionLabel='Reset filters'
                onAction={() => {
                  setTab('all')
                  setDateRange(undefined)
                  clearFilters()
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

        <Dialog open={Boolean(activeTx)} onOpenChange={() => setActiveTx(null)}>
          <DialogContent
            onCloseAutoFocus={(e) => {
              e.preventDefault()
              lastMenuTriggerRef.current?.focus()
            }}
          >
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
                <dd>{formatPaymentDate(activeTx.date)}</dd>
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
