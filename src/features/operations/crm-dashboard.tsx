import { useMemo, useState } from 'react'
import { endOfDay, parseISO, startOfDay } from 'date-fns'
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
import {
  Briefcase,
  CheckCircle2,
  Download,
  MoreHorizontal,
  Plus,
  Target,
  Users,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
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
import { BarList } from '@/components/dashboard/bar-list'
import { ChartCard } from '@/components/dashboard/chart-card'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { KpiCard } from '@/components/dashboard/kpi-card'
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
import {
  CRM_LEADS_BY_SOURCE,
  CRM_PIPELINE_STAGES,
  CRM_TOP_REPS,
  type CrmLeadStatus,
  INITIAL_CRM_LEADS,
} from './operations-data'

type CrmTask = { id: string; title: string; due: string; done: boolean }
type CrmLead = (typeof INITIAL_CRM_LEADS)[number]

const INITIAL_TASKS: CrmTask[] = [
  {
    id: 'ct-1',
    title: 'Send revised MSA to Northstar Logistics',
    due: 'Today',
    done: false,
  },
  {
    id: 'ct-2',
    title: 'Technical discovery demo with Brighton MedTech',
    due: 'Tomorrow',
    done: false,
  },
  {
    id: 'ct-3',
    title: 'Confirm Q1 renewal expansion with Surya Digital',
    due: 'Completed',
    done: true,
  },
]

export function CrmDashboard() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const [leads, setLeads] = useState(INITIAL_CRM_LEADS)
  const [tasks, setTasks] = useState<CrmTask[]>(INITIAL_TASKS)
  const [taskOpen, setTaskOpen] = useState(false)
  const [allRepsOpen, setAllRepsOpen] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  })

  const columns = useMemo<ColumnDef<CrmLead>[]>(
    () => [
      {
        accessorKey: 'company',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Lead' />
        ),
        cell: ({ row }) => (
          <div>
            <div className='font-medium'>{row.original.company}</div>
            <div className='text-xs text-muted-foreground'>
              {row.original.contact} · {row.original.email}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'source',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Source' />
        ),
        cell: ({ row }) => (
          <Badge variant='outline' className='text-xs'>
            {row.original.source}
          </Badge>
        ),
        filterFn: (row, id, value: string[]) =>
          !value?.length || value.includes(row.getValue(id)),
      },
      {
        accessorKey: 'status',
        header: 'Stage',
        cell: ({ row }) => (
          <Select
            value={row.original.status}
            onValueChange={(val) => {
              setLeads((prev) =>
                prev.map((item) =>
                  item.id === row.original.id
                    ? { ...item, status: val as CrmLeadStatus }
                    : item
                )
              )
              toast.success(`Moved ${row.original.company} to ${val} (demo).`)
            }}
          >
            <SelectTrigger
              aria-label={`Stage for ${row.original.company}`}
              className='h-7 w-28 text-xs'
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='New'>New</SelectItem>
              <SelectItem value='Qualified'>Qualified</SelectItem>
              <SelectItem value='Proposal'>Proposal</SelectItem>
              <SelectItem value='Won'>Won</SelectItem>
            </SelectContent>
          </Select>
        ),
        filterFn: (row, id, value: string[]) =>
          !value?.length || value.includes(row.getValue(id)),
      },
      {
        accessorKey: 'value',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Value'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='text-end font-semibold tabular-nums'>
            ${row.original.value.toLocaleString('en-US')}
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
                  aria-label={`Open menu for ${row.original.company}`}
                  className='size-8'
                >
                  <MoreHorizontal className='size-4' aria-hidden='true' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem
                  onSelect={async () => {
                    await navigator.clipboard?.writeText(row.original.email)
                    toast.success(`Copied ${row.original.email}.`)
                  }}
                >
                  Copy contact email
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    setLeads((prev) =>
                      prev.map((item) =>
                        item.id === row.original.id
                          ? { ...item, status: 'Won' }
                          : item
                      )
                    )
                    toast.success(`Marked ${row.original.company} Closed Won.`)
                  }}
                >
                  Mark Closed Won
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    []
  )

  const visibleLeads = useMemo(() => {
    if (!dateRange?.from) return leads
    const min = startOfDay(dateRange.from)
    const max = endOfDay(dateRange.to ?? dateRange.from)
    return leads.filter((lead) => {
      const d = parseISO(lead.createdAt)
      return d >= min && d <= max
    })
  }, [leads, dateRange])

  const pipelineKpis = useMemo(() => {
    if (!dateRange?.from) {
      return {
        valueLabel: '$1.28M',
        leadCountLabel: '1,060',
        winRateLabel: '28.4%',
      }
    }
    const sum = visibleLeads.reduce((acc, row) => acc + row.value, 0)
    const won = visibleLeads.filter((row) => row.status === 'Won').length
    const rate =
      visibleLeads.length > 0
        ? `${((won / visibleLeads.length) * 100).toFixed(1)}%`
        : '0.0%'
    return {
      valueLabel: `$${sum.toLocaleString('en-US')}`,
      leadCountLabel: String(visibleLeads.length),
      winRateLabel: rate,
    }
  }, [dateRange, visibleLeads])

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: visibleLeads,
    columns,
    state: {
      sorting,
      globalFilter,
      pagination,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    globalFilterFn: (row, _id, filterValue) => {
      const q = String(filterValue).toLowerCase()
      return (
        row.original.company.toLowerCase().includes(q) ||
        row.original.contact.toLowerCase().includes(q) ||
        row.original.owner.toLowerCase().includes(q)
      )
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return
    setTasks((prev) => [
      {
        id: `ct-${Date.now()}`,
        title: newTaskTitle.trim(),
        due: 'Upcoming',
        done: false,
      },
      ...prev,
    ])
    setNewTaskTitle('')
    setTaskOpen(false)
    toast.success('Added CRM follow-up task.')
  }

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <PageHeader
          title='CRM & Deal Pipeline'
          description='Qualified opportunities, lead attribution, sales rep quota attainment, and follow-up tasks.'
          actions={
            <>
              <DateRangePicker
                value={dateRange}
                onChange={(next) => {
                  setDateRange(next)
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
              />
              <Button
                type='button'
                variant='outline'
                className='h-9 gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-crm-pipeline-demo.csv',
                    [
                      'id',
                      'company',
                      'contact',
                      'source',
                      'stage',
                      'value',
                      'created_at',
                    ],
                    visibleLeads.map((l) => [
                      l.id,
                      l.company,
                      l.contact,
                      l.source,
                      l.status,
                      l.value,
                      l.createdAt,
                    ])
                  )
                  toast.success('Exported CRM pipeline leads (CSV).')
                }}
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
            </>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Pipeline Value'
            value={pipelineKpis.valueLabel}
            delta='+19.4% open opportunities'
            deltaTone='positive'
            icon={<Briefcase className='size-4' />}
          />
          <KpiCard
            title='Qualified Leads'
            value={pipelineKpis.leadCountLabel}
            delta='+142 this month'
            deltaTone='positive'
            icon={<Users className='size-4' />}
          />
          <KpiCard
            title='Win Rate'
            value={pipelineKpis.winRateLabel}
            delta='+3.1 pts vs last quarter'
            deltaTone='positive'
            icon={<Target className='size-4' />}
          />
          <KpiCard
            title='Avg. Close Cycle'
            value='21 days'
            delta='-4 days faster'
            deltaTone='positive'
            icon={<CheckCircle2 className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-5'>
            <ChartCard
              title='Leads by Source'
              description='Acquisition mix across qualified deals'
              caption='Donut chart showing qualified leads distributed by acquisition source'
            >
              <div className='flex flex-col items-center gap-4 sm:flex-row'>
                <div className='h-[190px] w-full max-w-[200px]'>
                  <ResponsiveContainer width='100%' height={190}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={CRM_LEADS_BY_SOURCE}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={50}
                        outerRadius={76}
                        paddingAngle={3}
                      >
                        {CRM_LEADS_BY_SOURCE.map((item) => (
                          <Cell key={item.name} fill={item.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--popover)',
                          borderColor: 'var(--border)',
                          borderRadius: 'var(--radius)',
                          color: 'var(--popover-foreground)',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className='w-full space-y-2 text-xs'>
                  {CRM_LEADS_BY_SOURCE.map((item) => (
                    <li
                      key={item.name}
                      className='flex items-center justify-between gap-2'
                    >
                      <span className='flex items-center gap-2 text-muted-foreground'>
                        <span
                          className='size-2.5 rounded-full'
                          style={{ backgroundColor: item.fill }}
                          aria-hidden='true'
                        />
                        {item.name}
                      </span>
                      <span className='font-medium tabular-nums'>
                        {item.value}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>
          </div>

          <Card className='min-w-0 shadow-none lg:col-span-7'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Sales Pipeline Funnel
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BarList items={CRM_PIPELINE_STAGES} />
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Follow-up Tasks
              </CardTitle>
              <Button
                type='button'
                size='sm'
                variant='outline'
                onClick={() => setTaskOpen(true)}
                className='h-8 gap-1'
              >
                <Plus className='size-3.5' aria-hidden='true' />
                Add task
              </Button>
            </CardHeader>
            <CardContent className='space-y-3'>
              {tasks.map((task) => (
                <label
                  key={task.id}
                  className='flex cursor-pointer items-start gap-2.5 rounded-md border p-3 text-sm'
                >
                  <Checkbox
                    checked={task.done}
                    onCheckedChange={(v) =>
                      setTasks((prev) =>
                        prev.map((item) =>
                          item.id === task.id
                            ? { ...item, done: Boolean(v) }
                            : item
                        )
                      )
                    }
                    className='mt-0.5'
                  />
                  <div className='min-w-0 flex-1'>
                    <div
                      className={
                        task.done ? 'line-through opacity-60' : 'font-medium'
                      }
                    >
                      {task.title}
                    </div>
                    <div className='text-xs text-muted-foreground'>
                      Due: {task.due}
                    </div>
                  </div>
                </label>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-8'>
            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
              <CardTitle className='text-base font-semibold'>Leads</CardTitle>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 gap-1.5 text-xs'
                onClick={() => {
                  downloadCsv(
                    'volum-filtered-leads-demo.csv',
                    ['id', 'company', 'source', 'stage', 'value'],
                    table
                      .getFilteredRowModel()
                      .rows.map(({ original: l }) => [
                        l.id,
                        l.company,
                        l.source,
                        l.status,
                        l.value,
                      ])
                  )
                  toast.success('Exported filtered leads (CSV).')
                }}
              >
                <Download className='size-3.5' aria-hidden='true' />
                Export
              </Button>
            </CardHeader>
            <CardContent className='space-y-4'>
              <DataTableToolbar
                table={table}
                searchPlaceholder='Filter leads...'
                filters={[
                  {
                    columnId: 'source',
                    title: 'Filters',
                    options: [
                      { label: 'Website', value: 'Website' },
                      { label: 'Referral', value: 'Referral' },
                      { label: 'LinkedIn', value: 'LinkedIn' },
                      { label: 'Ads', value: 'Ads' },
                    ],
                  },
                  {
                    columnId: 'status',
                    title: 'Stage',
                    options: [
                      { label: 'New', value: 'New' },
                      { label: 'Qualified', value: 'Qualified' },
                      { label: 'Proposal', value: 'Proposal' },
                      { label: 'Won', value: 'Won' },
                    ],
                  },
                ]}
              />

              {table.getRowModel().rows.length === 0 ? (
                <DataState
                  variant='filtered-empty'
                  title='No matching leads'
                  description='Adjust search query or source filter to inspect deals.'
                  actionLabel='Reset filters'
                  onAction={() => {
                    setGlobalFilter('')
                    setDateRange(undefined)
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
        </div>

        <Card className='shadow-none'>
          <CardHeader className='flex flex-row items-center justify-between space-y-0'>
            <CardTitle className='text-base font-semibold'>
              Top Sales Representatives
            </CardTitle>
            <Button
              type='button'
              size='sm'
              variant='outline'
              onClick={() => setAllRepsOpen(true)}
              className='h-8 text-xs'
            >
              View all
            </Button>
          </CardHeader>
          <CardContent className='grid gap-4 md:grid-cols-3'>
            {CRM_TOP_REPS.slice(0, 3).map((rep) => (
              <div key={rep.name} className='space-y-2 rounded-lg border p-4'>
                <div className='flex items-center justify-between gap-2'>
                  <div className='flex items-center gap-2'>
                    <Avatar className='size-8 border'>
                      <AvatarFallback className='text-xs'>
                        {getDisplayNameInitials(rep.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className='font-medium'>{rep.name}</span>
                  </div>
                  <StatusBadge
                    label={`${rep.attainment}% quota`}
                    tone={rep.attainment >= 100 ? 'success' : 'processing'}
                  />
                </div>
                <div className='text-lg font-bold tabular-nums'>
                  {rep.quota}
                </div>
                <Progress
                  value={Math.min(100, rep.attainment)}
                  className='h-2'
                />
                <p className='text-xs text-muted-foreground'>
                  {rep.deals} closed deals YTD
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Dialog open={allRepsOpen} onOpenChange={setAllRepsOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>All Sales Representatives</DialogTitle>
              <DialogDescription>
                Full YTD quota attainment ranking across workspace reps.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-2.5'>
              {CRM_TOP_REPS.map((rep) => (
                <div
                  key={rep.name}
                  className='flex items-center justify-between rounded-md border px-3 py-2 text-xs'
                >
                  <div className='flex items-center gap-2'>
                    <Avatar className='size-7 border'>
                      <AvatarFallback className='text-[10px]'>
                        {getDisplayNameInitials(rep.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className='font-medium'>{rep.name}</p>
                      <p className='text-muted-foreground'>
                        {rep.deals} closed deals
                      </p>
                    </div>
                  </div>
                  <div className='text-end'>
                    <p className='font-semibold tabular-nums'>{rep.quota}</p>
                    <p className='text-muted-foreground'>
                      {rep.attainment}% quota
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={taskOpen} onOpenChange={setTaskOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add follow-up task</DialogTitle>
              <DialogDescription className='sr-only'>
                Create a new CRM sales follow-up checklist item.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddTask} className='space-y-4'>
              <div className='space-y-1.5'>
                <Label htmlFor='crm-task-title'>Action item</Label>
                <Input
                  id='crm-task-title'
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder='Call procurement director before Friday'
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
                <Button type='submit'>Save task</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
