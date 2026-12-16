import { useMemo, useState } from 'react'
import { endOfDay, parseISO, startOfDay } from 'date-fns'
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
import {
  CheckCircle2,
  Download,
  MoreHorizontal,
  Plus,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { cn, getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  CRM_LEADS_BY_SOURCE,
  CRM_PIPELINE_STAGES,
  CRM_TOP_REPS,
  type CrmLeadStatus,
  INITIAL_CRM_LEADS,
} from './operations-data'

type CrmTask = {
  id: string
  title: string
  priority: string
  tone: string
  due: string
  done: boolean
}
type CrmLead = (typeof INITIAL_CRM_LEADS)[number]

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
}

const LEAD_SOURCE_OPACITIES = [0.92, 0.7, 0.45, 0.22]

const INITIAL_TASKS: CrmTask[] = [
  {
    id: 'ct-1',
    title: 'Send revised MSA to Northstar Logistics',
    priority: 'High',
    tone: 'bg-rose-500',
    due: 'Due Today',
    done: false,
  },
  {
    id: 'ct-2',
    title: 'Technical discovery demo with Brighton MedTech',
    priority: 'Medium',
    tone: 'bg-amber-500',
    due: 'Due Tomorrow',
    done: false,
  },
  {
    id: 'ct-3',
    title: 'Confirm Q1 renewal expansion with Surya Digital',
    priority: 'Low',
    tone: 'bg-emerald-500',
    due: 'Completed',
    done: true,
  },
]

export function CrmDashboard() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(2026, 10, 19),
    to: new Date(2026, 11, 16),
  })
  const [leads, setLeads] = useState(INITIAL_CRM_LEADS)
  const [statusFilter, setStatusFilter] = useState<'all' | CrmLeadStatus>('all')
  const [tasks, setTasks] = useState<CrmTask[]>(INITIAL_TASKS)
  const [taskOpen, setTaskOpen] = useState(false)
  const [allRepsOpen, setAllRepsOpen] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 6,
  })

  const filteredLeads = useMemo(() => {
    return leads.filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false
      if (!dateRange?.from) return true
      const d = parseISO(row.createdAt)
      return (
        d >= startOfDay(dateRange.from) &&
        d <= endOfDay(dateRange.to ?? dateRange.from)
      )
    })
  }, [leads, statusFilter, dateRange])

  const columns = useMemo<ColumnDef<CrmLead>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            aria-label='Select all CRM leads'
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(Boolean(v))}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${row.original.contact}`}
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
          />
        ),
        enableSorting: false,
      },
      {
        accessorKey: 'contact',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Lead' />
        ),
        cell: ({ row }) => (
          <div>
            <div className='font-medium'>{row.original.contact}</div>
            <div className='text-xs text-muted-foreground'>
              {row.original.email}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'company',
        header: 'Company',
        cell: ({ row }) => (
          <span className='text-muted-foreground'>{row.original.company}</span>
        ),
      },
      {
        accessorKey: 'source',
        header: 'Source',
        cell: ({ row }) => (
          <Badge variant='outline' className='font-normal'>
            {row.original.source}
          </Badge>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.status}
            tone={
              row.original.status === 'Won'
                ? 'success'
                : row.original.status === 'Proposal'
                  ? 'processing'
                  : 'warning'
            }
          />
        ),
      },
      {
        accessorKey: 'value',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Amount' />
        ),
        cell: ({ row }) => (
          <span className='font-semibold tabular-nums'>
            ${row.original.value.toLocaleString('en-US')}
          </span>
        ),
      },
      {
        id: 'actions',
        header: () => <span className='sr-only'>Actions</span>,
        cell: ({ row }) => (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                type='button'
                size='icon'
                variant='ghost'
                className='size-8'
                aria-label={`Actions for ${row.original.contact}`}
              >
                <MoreHorizontal className='size-4' aria-hidden='true' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              {(['New', 'Qualified', 'Proposal', 'Won'] as const).map(
                (stage) => (
                  <DropdownMenuItem
                    key={stage}
                    disabled={row.original.status === stage}
                    onSelect={() => {
                      setLeads((prev) =>
                        prev.map((l) =>
                          l.id === row.original.id
                            ? { ...l, status: stage as CrmLeadStatus }
                            : l
                        )
                      )
                      toast.success(
                        `Moved ${row.original.company} to ${stage}.`
                      )
                    }}
                  >
                    Move to {stage}
                  </DropdownMenuItem>
                )
              )}
              <DropdownMenuItem
                onSelect={() =>
                  toast.info(
                    `Owner: ${row.original.owner} · ${row.original.id}`
                  )
                }
              >
                Inspect lead info
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    []
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: filteredLeads,
    columns,
    state: { sorting, globalFilter, rowSelection, pagination },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const totalLeadsCount = CRM_LEADS_BY_SOURCE.reduce(
    (acc, item) => acc + item.value,
    0
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h1 className='text-2xl font-bold tracking-tight'>CRM Dashboard</h1>
          <div className='flex flex-wrap items-center gap-2'>
            <DateRangePicker value={dateRange} onChange={setDateRange} />
            <Button
              type='button'
              size='sm'
              className='h-9 gap-1.5'
              onClick={() => {
                downloadCsv(
                  'volum-crm-pipeline-demo.csv',
                  ['id', 'contact', 'company', 'source', 'value', 'status'],
                  filteredLeads.map((l) => [
                    l.id,
                    l.contact,
                    l.company,
                    l.source,
                    l.value,
                    l.status,
                  ])
                )
                toast.success('Exported CRM pipeline leads (CSV).')
              }}
            >
              <Download className='size-4' aria-hidden='true' />
              Export
            </Button>
          </div>
        </div>

        <Card className='overflow-hidden py-0 shadow-none'>
          <div className='border-b px-5 py-4'>
            <h2 className='text-base font-semibold'>Performance Overview</h2>
            <p className='text-xs text-muted-foreground'>
              Monthly commercial attainment &amp; pipeline summary
            </p>
          </div>
          <div className='grid grid-cols-2 divide-x divide-y sm:grid-cols-4 sm:divide-y-0'>
            <div className='space-y-2 p-5'>
              <div className='text-xs text-muted-foreground'>
                Target completion
              </div>
              <div className='flex items-baseline gap-1.5'>
                <span className='text-2xl font-bold tabular-nums'>48%</span>
                <span className='text-xs text-muted-foreground'>
                  of monthly target
                </span>
              </div>
              <Progress value={48} className='h-1.5' />
            </div>
            <div className='space-y-1 p-5'>
              <div className='text-xs text-muted-foreground'>
                Total customers
              </div>
              <div className='flex items-center gap-2'>
                <span className='text-2xl font-bold tabular-nums'>1,890</span>
                <Badge variant='secondary' className='text-xs tabular-nums'>
                  +10.4%
                </Badge>
              </div>
            </div>
            <div className='space-y-1 p-5'>
              <div className='text-xs text-muted-foreground'>Total deals</div>
              <div className='flex items-center gap-2'>
                <span className='text-2xl font-bold tabular-nums'>1,300</span>
                <Badge variant='secondary' className='text-xs tabular-nums'>
                  -0.8%
                </Badge>
              </div>
            </div>
            <div className='space-y-1 p-5'>
              <div className='text-xs text-muted-foreground'>Total revenue</div>
              <div className='flex items-center gap-2'>
                <span className='text-2xl font-bold tabular-nums'>
                  $435,578
                </span>
                <Badge variant='secondary' className='text-xs tabular-nums'>
                  +20.1%
                </Badge>
              </div>
            </div>
          </div>
        </Card>

        <div className='grid gap-4 md:grid-cols-3'>
          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Leads by Source
                </CardTitle>
                <CardDescription className='text-xs'>
                  Where new leads come from
                </CardDescription>
              </div>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 gap-1 text-xs'
                onClick={() =>
                  toast.success('Exported source breakdown (CSV).')
                }
              >
                <Download className='size-3.5' aria-hidden='true' />
                Export
              </Button>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='relative mx-auto h-40 w-full max-w-48'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={CRM_LEADS_BY_SOURCE}
                      dataKey='value'
                      nameKey='name'
                      innerRadius={46}
                      outerRadius={66}
                      paddingAngle={3}
                      isAnimationActive={false}
                    >
                      {CRM_LEADS_BY_SOURCE.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill='var(--foreground)'
                          fillOpacity={LEAD_SOURCE_OPACITIES[idx % 4]}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
                <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center'>
                  <span className='text-xs text-muted-foreground'>Leads</span>
                  <span className='text-lg font-bold tabular-nums'>
                    {totalLeadsCount}
                  </span>
                </div>
              </div>
              <div className='space-y-2 border-t pt-3 text-xs'>
                {CRM_LEADS_BY_SOURCE.map((src, idx) => (
                  <div
                    key={src.name}
                    className='flex items-center justify-between'
                  >
                    <span className='inline-flex items-center gap-2'>
                      <span
                        className={cn(
                          'size-2 rounded-full',
                          [
                            'bg-foreground',
                            'bg-foreground/70',
                            'bg-foreground/45',
                            'bg-foreground/20',
                          ][idx % 4]
                        )}
                        aria-hidden='true'
                      />
                      {src.name}
                    </span>
                    <span className='font-semibold tabular-nums'>
                      {src.value}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
              <div>
                <CardTitle className='text-base font-semibold'>Tasks</CardTitle>
                <CardDescription className='text-xs'>
                  Track upcoming account follow-ups
                </CardDescription>
              </div>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 gap-1 text-xs'
                onClick={() => setTaskOpen(true)}
              >
                <Plus className='size-3.5' aria-hidden='true' />
                Add Task
              </Button>
            </CardHeader>
            <CardContent className='divide-y'>
              {tasks.map((task) => (
                <label
                  key={task.id}
                  className='flex cursor-pointer items-start gap-2.5 py-3 text-xs first:pt-0 last:pb-0'
                >
                  <Checkbox
                    checked={task.done}
                    onCheckedChange={(v) =>
                      setTasks((prev) =>
                        prev.map((row) =>
                          row.id === task.id
                            ? { ...row, done: Boolean(v) }
                            : row
                        )
                      )
                    }
                    className='mt-0.5'
                  />
                  <div className='min-w-0'>
                    <div
                      className={cn(
                        'text-sm font-medium',
                        task.done && 'line-through opacity-60'
                      )}
                    >
                      {task.title}
                    </div>
                    <div className='mt-0.5 flex items-center gap-1.5 text-muted-foreground'>
                      <span
                        className={cn('size-1.5 rounded-full', task.tone)}
                        aria-hidden='true'
                      />
                      <span>
                        {task.priority} · {task.due}
                      </span>
                    </div>
                  </div>
                </label>
              ))}
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='pb-3'>
              <CardTitle className='text-base font-semibold'>
                Sales Pipeline
              </CardTitle>
              <CardDescription className='text-xs'>
                Conversion stage value &amp; volume
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex h-2 w-full gap-1 overflow-hidden rounded-full'>
                {CRM_PIPELINE_STAGES.map((st, idx) => (
                  <span
                    key={st.label}
                    className={cn(
                      'rounded-full',
                      [
                        'bg-foreground/20',
                        'bg-foreground/40',
                        'bg-foreground/60',
                        'bg-foreground/80',
                        'bg-foreground',
                      ][idx]
                    )}
                    style={{ width: `${Math.max(12, st.percent / 2)}%` }}
                  />
                ))}
              </div>
              <div className='space-y-3 text-xs'>
                {CRM_PIPELINE_STAGES.map((stage) => (
                  <div key={stage.label} className='space-y-1'>
                    <div className='flex items-center justify-between'>
                      <span className='font-medium'>{stage.label}</span>
                      <span className='text-muted-foreground tabular-nums'>
                        {stage.sublabel} ·{' '}
                        <strong className='text-foreground'>
                          {stage.valueLabel}
                        </strong>
                      </span>
                    </div>
                    <Progress value={stage.percent} className='h-1.5' />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 xl:grid-cols-12'>
          <Card className='min-w-0 overflow-hidden py-0 shadow-none xl:col-span-8'>
            <div className='flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between'>
              <h2 className='text-base font-semibold'>Leads</h2>
              <div className='flex flex-wrap items-center gap-2'>
                <div className='relative w-52 sm:w-60'>
                  <Search
                    className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <Input
                    value={globalFilter}
                    onChange={(e) => setGlobalFilter(e.target.value)}
                    placeholder='Filter leads...'
                    aria-label='Filter CRM leads'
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
                      <SlidersHorizontal
                        className='size-4'
                        aria-hidden='true'
                      />
                      Filters
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align='end' className='w-52 space-y-2'>
                    <div className='text-xs font-medium text-muted-foreground'>
                      Stage
                    </div>
                    <div className='flex flex-wrap gap-1.5'>
                      {(
                        ['all', 'New', 'Qualified', 'Proposal', 'Won'] as const
                      ).map((st) => (
                        <Button
                          key={st}
                          type='button'
                          size='sm'
                          variant={statusFilter === st ? 'default' : 'outline'}
                          className='h-8 px-2.5 text-xs'
                          onClick={() => setStatusFilter(st)}
                        >
                          {st === 'all' ? 'All' : st}
                        </Button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {table.getFilteredRowModel().rows.length === 0 ? (
              <div className='border-t p-6'>
                <DataState
                  variant='filtered-empty'
                  title='No matching CRM leads'
                  description='Reset filters to inspect active pipeline leads.'
                  actionLabel='Reset filters'
                  onAction={() => {
                    setGlobalFilter('')
                    setStatusFilter('all')
                    setDateRange(undefined)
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
                              header.id === 'actions' && 'pe-5 text-end'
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
                              cell.column.id === 'actions' && 'pe-5 text-end'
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

          <Card className='min-w-0 shadow-none xl:col-span-4'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Top Sales Reps
                </CardTitle>
                <CardDescription className='text-xs'>
                  Quota attainment &amp; closed deals
                </CardDescription>
              </div>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 text-xs'
                onClick={() => setAllRepsOpen(true)}
              >
                View all
              </Button>
            </CardHeader>
            <CardContent className='space-y-4'>
              {CRM_TOP_REPS.map((rep, idx) => (
                <div key={rep.name} className='space-y-1.5 text-xs'>
                  <div className='flex items-center justify-between gap-2'>
                    <div className='flex min-w-0 items-center gap-2.5'>
                      <span className='w-4 text-xs font-semibold text-muted-foreground tabular-nums'>
                        {idx + 1}
                      </span>
                      <Avatar className='size-7 shrink-0 border'>
                        <AvatarImage src={rep.avatar} alt='' />
                        <AvatarFallback>
                          {getDisplayNameInitials(rep.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className='truncate font-medium'>{rep.name}</span>
                    </div>
                    <div className='shrink-0 text-end tabular-nums'>
                      <div className='font-semibold'>{rep.quota}</div>
                      <div className='text-muted-foreground'>
                        {rep.deals} deals
                      </div>
                    </div>
                  </div>
                  <Progress value={rep.attainment} className='h-1.5' />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </Main>

      <Dialog open={taskOpen} onOpenChange={setTaskOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Follow-Up Task</DialogTitle>
            <DialogDescription>
              Creates an action reminder for active pipeline deals.
            </DialogDescription>
          </DialogHeader>
          <form
            className='space-y-4'
            onSubmit={(e) => {
              e.preventDefault()
              if (!newTaskTitle.trim()) return
              setTasks((prev) => [
                {
                  id: `ct-${prev.length + 1}`,
                  title: newTaskTitle.trim(),
                  priority: 'Medium',
                  tone: 'bg-amber-500',
                  due: 'Scheduled',
                  done: false,
                },
                ...prev,
              ])
              setNewTaskTitle('')
              setTaskOpen(false)
              toast.success('CRM follow-up task scheduled.')
            }}
          >
            <div className='space-y-1.5'>
              <Label htmlFor='crm-task-title'>Task title</Label>
              <Input
                id='crm-task-title'
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder='Schedule executive pricing call'
                required
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setTaskOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!newTaskTitle.trim()}>
                Add task
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={allRepsOpen} onOpenChange={setAllRepsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sales Team Roster &amp; Quota Performance</DialogTitle>
            <DialogDescription>
              Full Q4 attainment standings across enterprise account executives.
            </DialogDescription>
          </DialogHeader>
          <div className='divide-y text-xs'>
            {CRM_TOP_REPS.map((rep) => (
              <div
                key={rep.name}
                className='flex items-center justify-between py-2.5'
              >
                <div className='flex items-center gap-2'>
                  <CheckCircle2 className='size-3.5 text-emerald-500' />
                  <span className='font-medium'>{rep.name}</span>
                  <span className='text-muted-foreground'>
                    ({rep.deals} closed deals)
                  </span>
                </div>
                <div className='font-semibold tabular-nums'>
                  {rep.quota} ({rep.attainment}%)
                </div>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setAllRepsOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
