import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  type ColumnDef,
  type PaginationState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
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
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ChartCard } from '@/components/dashboard/chart-card'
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
import { INITIAL_PM_PROJECTS, PM_REPORTS_BUDGET } from './pm-data'

type ReportRow = (typeof INITIAL_PM_PROJECTS)[number]

export function ProjectManagementReports() {
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 6,
  })

  const columns = useMemo<ColumnDef<ReportRow>[]>(
    () => [
      {
        accessorKey: 'name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Project Name' />
        ),
        cell: ({ row }) => (
          <div>
            <Link
              to='/dashboards/project-management/detail'
              search={{ projectId: row.original.id }}
              className='font-medium hover:underline'
            >
              {row.original.name}
            </Link>
            <div className='text-xs text-muted-foreground'>
              {row.original.client}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'lead',
        header: 'Lead',
      },
      {
        accessorKey: 'budgetNumeric',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Budget' />
        ),
        cell: ({ row }) => (
          <span className='tabular-nums'>{row.original.budget}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Health',
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.status}
            tone={row.original.status === 'on-track' ? 'success' : 'warning'}
          />
        ),
        filterFn: (row, id, value: string[]) =>
          !value?.length || value.includes(row.getValue(id)),
      },
      {
        accessorKey: 'progress',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Progress' />
        ),
        cell: ({ row }) => (
          <div className='flex min-w-32 items-center gap-2'>
            <Progress value={row.original.progress} className='h-2' />
            <span className='w-9 text-end text-xs font-semibold tabular-nums'>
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
    data: INITIAL_PM_PROJECTS,
    columns,
    state: { sorting, globalFilter, pagination },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    globalFilterFn: (row, _id, filterValue) => {
      const q = String(filterValue).toLowerCase()
      return (
        row.original.name.toLowerCase().includes(q) ||
        row.original.client.toLowerCase().includes(q) ||
        row.original.lead.toLowerCase().includes(q)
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
          title='Project Reports'
          description='Sprint capacity utilization, budget adherence, and risk registers.'
          actions={
            <Button
              type='button'
              variant='outline'
              className='h-9 gap-1.5'
              onClick={() => {
                const filteredRows = table.getFilteredRowModel().rows
                downloadCsv(
                  'volum-pm-reports-demo.csv',
                  [
                    'id',
                    'name',
                    'client',
                    'lead',
                    'budget',
                    'status',
                    'progress',
                  ],
                  filteredRows.map(({ original: p }) => [
                    p.id,
                    p.name,
                    p.client,
                    p.lead,
                    p.budget,
                    p.status,
                    `${p.progress}%`,
                  ])
                )
                toast.success(
                  `Exported ${filteredRows.length} filtered project(s) (CSV).`
                )
              }}
            >
              <Download className='size-4' aria-hidden='true' />
              Export CSV
            </Button>
          }
        />

        <ChartCard
          title='Sprint Velocity: Planned vs Actual'
          description='Story points delivered per two-week sprint'
          caption='Grouped bar chart comparing planned story points versus actual completed points per sprint'
        >
          <ResponsiveContainer width='100%' height={270}>
            <BarChart data={PM_REPORTS_BUDGET}>
              <CartesianGrid
                vertical={false}
                stroke='var(--border)'
                strokeDasharray='3 3'
              />
              <XAxis
                dataKey='sprint'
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
              <Bar
                isAnimationActive={false}
                dataKey='planned'
                name='Planned'
                fill='var(--chart-2)'
                radius={[4, 4, 0, 0]}
              />
              <Bar
                isAnimationActive={false}
                dataKey='actual'
                name='Actual'
                fill='var(--chart-1)'
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <Card className='min-w-0 shadow-none'>
          <CardHeader>
            <CardTitle className='text-base font-semibold'>
              Budget &amp; Risk Summary
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <DataTableToolbar
              table={table}
              searchPlaceholder='Search projects...'
              filters={[
                {
                  columnId: 'status',
                  title: 'Filters',
                  options: [
                    { label: 'On Track', value: 'on-track' },
                    { label: 'At Risk', value: 'at-risk' },
                  ],
                },
              ]}
            />

            {table.getRowModel().rows.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No matching projects'
                description='Clear search filters to inspect project budgets.'
                actionLabel='Reset filters'
                onAction={() => {
                  setGlobalFilter('')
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
