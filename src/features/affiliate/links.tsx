import { useMemo, useState } from 'react'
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
import { Copy, MoreHorizontal, Plus } from 'lucide-react'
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
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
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
import { INITIAL_TRACKING_LINKS } from './affiliate-data'

type TrackingLinkRow = (typeof INITIAL_TRACKING_LINKS)[number]

const WINDOW_MULTIPLIER = { '7d': 0.35, '14d': 0.65, '30d': 1 } as const
const CHANNELS = ['YouTube', 'Blog SEO', 'Newsletter', 'Social'] as const

function inlineSparkPath(points: number[]): string {
  const min = Math.min(...points)
  const max = Math.max(...points)
  const span = Math.max(1, max - min)
  return points
    .map((val, idx) => {
      const x = Math.round((idx / Math.max(1, points.length - 1)) * 44 + 2)
      const y = Math.round(16 - ((val - min) / span) * 12)
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')
}

export function AffiliateLinks() {
  const [links, setLinks] = useState(INITIAL_TRACKING_LINKS)
  const [chartWindow, setChartWindow] = useState<'7d' | '14d' | '30d'>('14d')
  const [statusTab, setStatusTab] = useState<'all' | 'active' | 'paused'>('all')
  const [channelFilter, setChannelFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })
  const [createOpen, setCreateOpen] = useState(false)
  const [label, setLabel] = useState('')
  const [channel, setChannel] = useState('YouTube')

  const counts = useMemo(
    () => ({
      all: links.length,
      active: links.filter((l) => l.active).length,
      paused: links.filter((l) => !l.active).length,
    }),
    [links]
  )

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return links.filter((l) => {
      if (statusTab === 'active' && !l.active) return false
      if (statusTab === 'paused' && l.active) return false
      if (channelFilter !== 'all' && l.channel !== channelFilter) return false
      return (
        !q ||
        l.label.toLowerCase().includes(q) ||
        l.shortUrl.toLowerCase().includes(q) ||
        l.campaign.toLowerCase().includes(q) ||
        l.channel.toLowerCase().includes(q)
      )
    })
  }, [links, statusTab, channelFilter, searchQuery])

  const channelBreakdown = useMemo(() => {
    const raw = CHANNELS.map((ch) => ({
      channel: ch,
      clicks: Math.round(
        links
          .filter((l) => l.channel === ch)
          .reduce((acc, l) => acc + l.clicks, 0) *
          WINDOW_MULTIPLIER[chartWindow]
      ),
    }))
    const sum = Math.max(
      1,
      raw.reduce((acc, row) => acc + row.clicks, 0)
    )
    return {
      total: sum,
      rows: raw.map((r) => ({
        ...r,
        pct: ((r.clicks / sum) * 100).toFixed(1),
      })),
    }
  }, [links, chartWindow])

  const columns = useMemo<ColumnDef<TrackingLinkRow>[]>(
    () => [
      {
        accessorKey: 'label',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Link' />
        ),
        cell: ({ row }) => (
          <div className='max-w-52'>
            <div className='truncate font-medium'>{row.original.label}</div>
            <div className='mt-0.5 flex items-center gap-1 text-xs text-muted-foreground'>
              <span className='truncate font-mono'>
                {row.original.shortUrl}
              </span>
              <Button
                type='button'
                size='icon'
                variant='ghost'
                aria-label={`Copy URL for ${row.original.label}`}
                onClick={async () => {
                  await navigator.clipboard?.writeText(row.original.shortUrl)
                  toast.success(`Copied link for "${row.original.label}".`)
                }}
                className='size-8 shrink-0'
              >
                <Copy className='size-3.5' aria-hidden='true' />
              </Button>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'campaign',
        header: 'Campaign',
        cell: ({ row }) => (
          <div>
            <div className='font-medium'>{row.original.campaign}</div>
            <div className='text-xs text-muted-foreground'>
              {row.original.rateHint}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'channel',
        header: 'Channel',
        cell: ({ row }) => (
          <span className='inline-flex items-center gap-1.5 text-sm'>
            <span
              className='size-1.5 rounded-full bg-foreground/60'
              aria-hidden='true'
            />
            {row.original.channel}
          </span>
        ),
      },
      {
        accessorKey: 'clicks',
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title='Clicks (30d)'
            className='justify-end'
          />
        ),
        cell: ({ row }) => (
          <div className='flex items-center justify-end gap-2 tabular-nums'>
            <svg
              viewBox='0 0 48 18'
              aria-hidden='true'
              className='hidden h-4 w-12 shrink-0 xl:block'
            >
              <path
                d={inlineSparkPath(row.original.spark)}
                fill='none'
                stroke='var(--foreground)'
                strokeOpacity='0.7'
                strokeWidth='1.5'
                strokeLinecap='round'
              />
            </svg>
            <span>{row.original.clicks.toLocaleString('en-US')}</span>
          </div>
        ),
      },
      {
        accessorKey: 'conversions',
        header: () => <div className='text-end'>Conv.</div>,
        cell: ({ row }) => (
          <div className='text-end tabular-nums'>
            {row.original.conversions}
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
            ${row.original.commission.toLocaleString('en-US')}
          </div>
        ),
      },
      {
        accessorKey: 'active',
        header: 'Status',
        cell: ({ row }) => (
          <div className='flex items-center gap-2'>
            <Switch
              checked={row.original.active}
              aria-label={`Toggle ${row.original.label}`}
              onCheckedChange={(checked) =>
                setLinks((prev) =>
                  prev.map((l) =>
                    l.id === row.original.id ? { ...l, active: checked } : l
                  )
                )
              }
            />
            <StatusBadge
              label={row.original.active ? 'Active' : 'Paused'}
              tone={row.original.active ? 'success' : 'neutral'}
            />
          </div>
        ),
      },
      {
        id: 'actions',
        header: () => <span className='sr-only'>Actions</span>,
        cell: ({ row }) => (
          <div className='text-end'>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  className='size-8'
                  aria-label={`Actions for ${row.original.label}`}
                >
                  <MoreHorizontal className='size-4' aria-hidden='true' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem
                  onSelect={async () => {
                    await navigator.clipboard?.writeText(row.original.shortUrl)
                    toast.success(`Copied ${row.original.shortUrl}`)
                  }}
                >
                  Copy short URL
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() =>
                    setLinks((prev) =>
                      prev.map((l) =>
                        l.id === row.original.id
                          ? { ...l, active: !l.active }
                          : l
                      )
                    )
                  }
                >
                  {row.original.active ? 'Pause link' : 'Activate link'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    []
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: filteredLinks,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!label.trim()) return
    const slug = label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    setLinks((prev) => [
      {
        id: `LNK-${Date.now()}`,
        label: label.trim(),
        campaign: 'Volum Audio Pro',
        rateHint: '12% RevShare',
        channel,
        shortUrl: `https://go.volum.dev/r/${slug || 'ref'}`,
        clicks: 0,
        conversions: 0,
        epc: '$0.00',
        commission: 0,
        spark: [10, 10, 10, 10, 10, 10, 10, 10],
        active: true,
      },
      ...prev,
    ])
    setPagination((p) => ({ ...p, pageIndex: 0 }))
    setLabel('')
    setCreateOpen(false)
    toast.success('Created affiliate tracking link (demo).')
  }

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Links</h1>
            <p className='text-xs text-muted-foreground'>
              Create tracking links, share them on your channels and see which
              ones convert.
            </p>
          </div>
          <Button
            type='button'
            onClick={() => setCreateOpen(true)}
            className='h-9 gap-1.5 self-start sm:self-auto'
          >
            <Plus className='size-4' aria-hidden='true' />
            New tracking link
          </Button>
        </div>

        <Card className='py-0 shadow-none'>
          <div className='grid divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-5'>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>Active links</div>
              <div className='text-2xl font-bold tabular-nums'>
                {counts.active}{' '}
                <span className='text-base font-normal text-muted-foreground'>
                  / {counts.all}
                </span>
              </div>
              <div className='text-xs text-muted-foreground'>
                {counts.paused} paused, 5 campaigns
              </div>
            </div>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>
                Clicks, last 7 days
              </div>
              <div className='text-2xl font-bold tabular-nums'>
                {links
                  .reduce((acc, item) => acc + item.clicks, 0)
                  .toLocaleString('en-US')}
              </div>
              <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                +18.4% vs prior 7 days
              </div>
            </div>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>
                Conv. rate, last 7 days
              </div>
              <div className='text-2xl font-bold tabular-nums'>3.42%</div>
              <div className='text-xs font-medium text-rose-600 dark:text-rose-400'>
                -0.2% vs prior 7 days
              </div>
            </div>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>
                EPC, last 7 days
              </div>
              <div className='text-2xl font-bold tabular-nums'>$0.62</div>
              <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                +4.1% vs prior 7 days
              </div>
            </div>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>
                Commission, last 7 days
              </div>
              <div className='text-2xl font-bold tabular-nums'>$4,150.00</div>
              <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                +19.9% vs prior 7 days
              </div>
            </div>
          </div>
        </Card>

        <Card className='shadow-none'>
          <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-2'>
            <div>
              <CardTitle className='text-base font-semibold'>
                Clicks by channel
              </CardTitle>
              <CardDescription className='text-xs'>
                {channelBreakdown.total.toLocaleString('en-US')} clicks in the
                selected {chartWindow} window.
              </CardDescription>
            </div>
            <Tabs
              value={chartWindow}
              onValueChange={(v) => setChartWindow(v as '7d' | '14d' | '30d')}
            >
              <TabsList className='h-9'>
                <TabsTrigger value='7d' className='h-8 text-xs'>
                  7d
                </TabsTrigger>
                <TabsTrigger value='14d' className='h-8 text-xs'>
                  14d
                </TabsTrigger>
                <TabsTrigger value='30d' className='h-8 text-xs'>
                  30d
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='h-56 w-full'>
              <ResponsiveContainer width='100%' height='100%'>
                <BarChart data={channelBreakdown.rows}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='channel'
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
                    dataKey='clicks'
                    name='Clicks'
                    fill='var(--foreground)'
                    fillOpacity={0.85}
                    maxBarSize={42}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className='grid divide-y border-t pt-3 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4'>
              {channelBreakdown.rows.map((row, idx) => (
                <div
                  key={row.channel}
                  className='space-y-0.5 py-2 sm:px-4 sm:first:ps-0'
                >
                  <div className='flex items-center gap-1.5 text-xs text-muted-foreground'>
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
                    {row.channel}
                  </div>
                  <div className='text-sm font-semibold tabular-nums'>
                    {row.clicks.toLocaleString('en-US')}{' '}
                    <span className='text-xs font-normal text-muted-foreground'>
                      {row.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className='shadow-none'>
          <CardHeader className='space-y-4'>
            <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Your links
                </CardTitle>
                <CardDescription className='text-xs'>
                  Clicks, conversions, and commissions across UTM short links.
                </CardDescription>
              </div>
              <div className='flex flex-wrap items-center gap-2'>
                <Tabs
                  value={statusTab}
                  onValueChange={(v) => {
                    setStatusTab(v as 'all' | 'active' | 'paused')
                    setPagination((p) => ({ ...p, pageIndex: 0 }))
                  }}
                >
                  <TabsList className='h-9'>
                    <TabsTrigger value='all' className='h-8 text-xs'>
                      All {counts.all}
                    </TabsTrigger>
                    <TabsTrigger value='active' className='h-8 text-xs'>
                      Active {counts.active}
                    </TabsTrigger>
                    <TabsTrigger value='paused' className='h-8 text-xs'>
                      Paused {counts.paused}
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <Select
                  value={channelFilter}
                  onValueChange={(v) => {
                    setChannelFilter(v)
                    setPagination((p) => ({ ...p, pageIndex: 0 }))
                  }}
                >
                  <SelectTrigger
                    aria-label='Filter link channel'
                    className='h-9 w-36'
                  >
                    <SelectValue placeholder='All channels' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All channels</SelectItem>
                    {CHANNELS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setPagination((p) => ({ ...p, pageIndex: 0 }))
                  }}
                  placeholder='Search label, slug or brand...'
                  aria-label='Search tracking links'
                  className='h-9 w-full sm:w-52'
                />
              </div>
            </div>
          </CardHeader>

          <CardContent className='space-y-4 px-0'>
            {filteredLinks.length === 0 ? (
              <div className='px-6'>
                <DataState
                  variant='filtered-empty'
                  title='No matching tracking links'
                  description='Reset filters to inspect all affiliate tracking URLs.'
                  actionLabel='Show all links'
                  onAction={() => {
                    setStatusTab('all')
                    setChannelFilter('all')
                    setSearchQuery('')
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
                              'px-2',
                              header.id === 'label' && 'ps-6',
                              header.id === 'actions' && 'pe-6 text-end'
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
                              'px-2',
                              cell.column.id === 'label' && 'ps-6',
                              cell.column.id === 'actions' && 'pe-6 text-end'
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

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create tracking link</DialogTitle>
              <DialogDescription className='sr-only'>
                Generate a short referral tracking URL for a partner channel.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className='space-y-4'>
              <div className='space-y-1.5'>
                <Label htmlFor='aff-link-label'>Link label</Label>
                <Input
                  id='aff-link-label'
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder='Q1 Desk Upgrade Video'
                  required
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='aff-link-channel'>Distribution channel</Label>
                <Select value={channel} onValueChange={setChannel}>
                  <SelectTrigger
                    id='aff-link-channel'
                    aria-label='Distribution channel'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CHANNELS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button type='submit'>Create link</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
