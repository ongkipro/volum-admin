import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  type ColumnDef,
  type PaginationState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { Download, Search, SlidersHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  INITIAL_PM_PROJECTS,
  type PmProjectItem,
  type PmStatus,
} from './pm-data'

const REPORT_STATUS_META: Record<
  PmStatus,
  { label: string; tone: 'success' | 'warning' | 'processing' | 'failed' }
> = {
  active: { label: 'Active', tone: 'success' },
  pending: { label: 'On hold', tone: 'warning' },
  completed: { label: 'Completed', tone: 'processing' },
  cancelled: { label: 'Cancelled', tone: 'failed' },
}

export function ProjectManagementReports() {
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | PmStatus>('all')
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 8,
  })

  const filtered = useMemo(() => {
    const q = globalFilter.trim().toLowerCase()
    return INITIAL_PM_PROJECTS.filter(
      (p) =>
        (statusFilter === 'all' || p.status === statusFilter) &&
        (!q ||
          p.name.toLowerCase().includes(q) ||
          p.client.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q))
    )
  }, [globalFilter, statusFilter])

  const columns = useMemo<ColumnDef<PmProjectItem>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            aria-label='Select all project reports'
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(Boolean(v))}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${row.original.name}`}
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'id',
        header: 'ID',
        cell: ({ row }) => (
          <span className='font-mono text-muted-foreground tabular-nums'>
            {row.original.id}
          </span>
        ),
      },
      {
        accessorKey: 'name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Project Name' />
        ),
        cell: ({ row }) => (
          <Link
            to='/dashboards/project-management/detail'
            search={{ projectId: row.original.id }}
            className='font-medium hover:underline'
          >
            {row.original.name}
          </Link>
        ),
      },
      {
        accessorKey: 'client',
        header: 'Client',
        cell: ({ row }) => (
          <span className='text-muted-foreground'>{row.original.client}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const meta = REPORT_STATUS_META[row.original.status]
          return <StatusBadge label={meta.label} tone={meta.tone} />
        },
      },
      {
        accessorKey: 'startDate',
        header: 'Start Date',
        cell: ({ row }) => (
          <span className='text-muted-foreground tabular-nums'>
            {row.original.startDate}
          </span>
        ),
      },
      {
        accessorKey: 'due',
        header: 'End Date',
        cell: ({ row }) => (
          <span className='text-muted-foreground tabular-nums'>
            {row.original.due}
          </span>
        ),
      },
      {
        accessorKey: 'budgetNumeric',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Budget' />
        ),
        cell: ({ row }) => (
          <span className='font-medium tabular-nums'>
            {row.original.budget}
          </span>
        ),
      },
      {
        accessorKey: 'progress',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Progress' />
        ),
        cell: ({ row }) => (
          <div className='flex min-w-28 items-center gap-2'>
            <Progress value={row.original.progress} className='h-1.5 w-16' />
            <span className='text-xs text-muted-foreground tabular-nums'>
              {row.original.progress}%
            </span>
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
    state: { sorting, rowSelection, pagination },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h1 className='text-2xl font-bold tracking-tight'>Project Reports</h1>
          <Button
            type='button'
            size='sm'
            variant='outline'
            className='h-9 gap-1.5'
            onClick={() => {
              downloadCsv(
                'volum-project-reports.csv',
                ['id', 'name', 'client', 'status', 'budget', 'progress'],
                filtered.map((p) => [
                  p.id,
                  p.name,
                  p.client,
                  p.status,
                  p.budget,
                  `${p.progress}%`,
                ])
              )
              toast.success('Exported project health & budget report (CSV).')
            }}
          >
            <Download className='size-4' aria-hidden='true' />
            Export CSV
          </Button>
        </div>

        <Card className='grid grid-cols-2 divide-x divide-y overflow-hidden py-0 shadow-none sm:grid-cols-4 sm:divide-y-0'>
          <div className='space-y-1 p-5'>
            <div className='text-xs text-muted-foreground'>Projects</div>
            <div className='text-2xl font-bold tabular-nums'>
              {INITIAL_PM_PROJECTS.length}
            </div>
            <div className='text-xs text-muted-foreground'>
              {INITIAL_PM_PROJECTS.filter((p) => p.status === 'active').length}{' '}
              active
            </div>
          </div>
          <div className='space-y-1 p-5'>
            <div className='text-xs text-muted-foreground'>Completed</div>
            <div className='text-2xl font-bold tabular-nums'>
              {
                INITIAL_PM_PROJECTS.filter((p) => p.status === 'completed')
                  .length
              }
            </div>
            <div className='text-xs text-muted-foreground'>
              {INITIAL_PM_PROJECTS.filter((p) => p.status === 'pending').length}{' '}
              on hold
            </div>
          </div>
          <div className='space-y-1 p-5'>
            <div className='text-xs text-muted-foreground'>Total budget</div>
            <div className='text-2xl font-bold tabular-nums'>
              $
              {INITIAL_PM_PROJECTS.reduce(
                (acc, p) => acc + p.budgetNumeric,
                0
              ).toLocaleString('en-US')}
            </div>
            <div className='text-xs text-muted-foreground'>58% spent</div>
          </div>
          <div className='space-y-1 p-5'>
            <div className='text-xs text-muted-foreground'>Avg. progress</div>
            <div className='text-2xl font-bold tabular-nums'>
              {Math.round(
                INITIAL_PM_PROJECTS.reduce((acc, p) => acc + p.progress, 0) /
                  INITIAL_PM_PROJECTS.length
              )}
              %
            </div>
            <div className='text-xs text-muted-foreground'>
              across active projects
            </div>
          </div>
        </Card>

        <Card className='min-w-0 overflow-hidden py-0 shadow-none'>
          <div className='flex flex-wrap items-center gap-2 p-5'>
            <div className='relative w-56 sm:w-64'>
              <Search
                className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                aria-hidden='true'
              />
              <Input
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                placeholder='Search projects...'
                aria-label='Search project reports'
                className='h-9 ps-8 text-sm'
              />
            </div>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='h-9 gap-1.5'
                >
                  <SlidersHorizontal className='size-4' aria-hidden='true' />
                  Filters
                </Button>
              </PopoverTrigger>
              <PopoverContent align='start' className='w-52 space-y-2'>
                <div className='text-xs font-medium text-muted-foreground'>
                  Status
                </div>
                <div className='flex flex-wrap gap-1.5'>
                  {(
                    [
                      'all',
                      'active',
                      'pending',
                      'completed',
                      'cancelled',
                    ] as const
                  ).map((s) => (
                    <Button
                      key={s}
                      type='button'
                      size='sm'
                      variant={statusFilter === s ? 'default' : 'outline'}
                      className='h-8 px-2.5 text-xs capitalize'
                      onClick={() => setStatusFilter(s)}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {table.getFilteredRowModel().rows.length === 0 ? (
            <div className='border-t p-6'>
              <DataState
                variant='filtered-empty'
                title='No matching projects'
                description='Adjust or reset search and filters.'
                actionLabel='Reset filters'
                onAction={() => {
                  setGlobalFilter('')
                  setStatusFilter('all')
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
                          className={cn(
                            'px-2',
                            header.id === 'select' && 'w-10 ps-5',
                            header.id === 'progress' && 'pe-5'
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
                      key={row.original.id}
                      data-state={row.getIsSelected() && 'selected'}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cn(
                            'px-2',
                            cell.column.id === 'select' && 'ps-5',
                            cell.column.id === 'progress' && 'pe-5'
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

          <div className='border-t px-5 py-3'>
            <DataTablePagination table={table} />
          </div>
        </Card>
      </Main>
    </>
  )
}
