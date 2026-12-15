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
import { Copy, Plus } from 'lucide-react'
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
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import { ChartCard } from '@/components/dashboard/chart-card'
import { PageHeader } from '@/components/dashboard/page-header'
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

export function AffiliateLinks() {
  const [links, setLinks] = useState(INITIAL_TRACKING_LINKS)
  const [chartWindow, setChartWindow] = useState<'7d' | '14d' | '30d'>('30d')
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
        l.channel.toLowerCase().includes(q)
      )
    })
  }, [links, statusTab, channelFilter, searchQuery])

  const chartData = ['YouTube', 'Blog SEO', 'Newsletter', 'Social'].map(
    (ch) => ({
      channel: ch,
      clicks: Math.round(
        links
          .filter((l) => l.channel === ch)
          .reduce((acc, l) => acc + l.clicks, 0) *
          WINDOW_MULTIPLIER[chartWindow]
      ),
    })
  )

  const columns = useMemo<ColumnDef<TrackingLinkRow>[]>(
    () => [
      {
        accessorKey: 'label',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Campaign / Label' />
        ),
        cell: ({ row }) => (
          <span className='font-medium'>{row.original.label}</span>
        ),
      },
      {
        accessorKey: 'channel',
        header: 'Channel',
      },
      {
        accessorKey: 'shortUrl',
        header: 'Short URL',
        cell: ({ row }) => (
          <span className='font-mono text-xs text-muted-foreground'>
            {row.original.shortUrl}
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
          <div className='text-end tabular-nums'>
            {row.original.clicks.toLocaleString('en-US')}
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
        header: 'Active',
        cell: ({ row }) => (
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
        ),
      },
      {
        id: 'copy',
        header: () => <div className='text-end'>Copy</div>,
        cell: ({ row }) => (
          <div className='text-end'>
            <Button
              type='button'
              size='sm'
              variant='outline'
              aria-label={`Copy URL for ${row.original.label}`}
              onClick={async () => {
                await navigator.clipboard?.writeText(row.original.shortUrl)
                toast.success(`Copied link for "${row.original.label}".`)
              }}
              className='h-8 gap-1'
            >
              <Copy className='size-3.5' aria-hidden='true' />
              Copy
            </Button>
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
        channel,
        shortUrl: `https://go.volum.dev/r/${slug || 'ref'}`,
        clicks: 0,
        conversions: 0,
        commission: 0,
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
        <PageHeader
          title='Tracking Links'
          description='Generate UTM-tagged short links, monitor click volume, and toggle availability.'
          actions={
            <Button
              type='button'
              onClick={() => setCreateOpen(true)}
              className='h-9 gap-1.5'
            >
              <Plus className='size-4' aria-hidden='true' />
              New tracking link
            </Button>
          }
        />

        <div className='grid gap-4 sm:grid-cols-3'>
          <Card className='shadow-none'>
            <CardContent className='pt-5'>
              <div className='text-xs text-muted-foreground'>Active Links</div>
              <div className='mt-1 text-xl font-bold tabular-nums'>
                {counts.active} / {counts.all}
              </div>
            </CardContent>
          </Card>
          <Card className='shadow-none'>
            <CardContent className='pt-5'>
              <div className='text-xs text-muted-foreground'>
                Total Clicks (30d)
              </div>
              <div className='mt-1 text-xl font-bold tabular-nums'>
                {links
                  .reduce((acc, item) => acc + item.clicks, 0)
                  .toLocaleString('en-US')}
              </div>
            </CardContent>
          </Card>
          <Card className='shadow-none'>
            <CardContent className='pt-5'>
              <div className='text-xs text-muted-foreground'>Top Channel</div>
              <div className='mt-1 text-xl font-bold'>YouTube</div>
            </CardContent>
          </Card>
        </div>

        <ChartCard
          title='Clicks by Channel'
          description='Aggregated clicks grouped by partner channel'
          caption='Bar chart comparing referral clicks across YouTube, Blog SEO, Newsletter, and Social'
          action={
            <Tabs
              value={chartWindow}
              onValueChange={(v) => setChartWindow(v as '7d' | '14d' | '30d')}
            >
              <TabsList className='h-8'>
                <TabsTrigger value='7d' className='h-7 px-2.5 text-xs'>
                  7d
                </TabsTrigger>
                <TabsTrigger value='14d' className='h-7 px-2.5 text-xs'>
                  14d
                </TabsTrigger>
                <TabsTrigger value='30d' className='h-7 px-2.5 text-xs'>
                  30d
                </TabsTrigger>
              </TabsList>
            </Tabs>
          }
        >
          <ResponsiveContainer width='100%' height={220}>
            <BarChart data={chartData}>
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
                fill='var(--primary)'
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='space-y-3'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <CardTitle className='text-base font-semibold'>
                Your links
              </CardTitle>
              <Tabs
                value={statusTab}
                onValueChange={(v) => {
                  setStatusTab(v as 'all' | 'active' | 'paused')
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
              >
                <TabsList>
                  <TabsTrigger value='all'>All ({counts.all})</TabsTrigger>
                  <TabsTrigger value='active'>
                    Active ({counts.active})
                  </TabsTrigger>
                  <TabsTrigger value='paused'>
                    Paused ({counts.paused})
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              <Input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
                placeholder='Search label, slug or brand...'
                aria-label='Search tracking links'
                className='h-9 w-full sm:w-64'
              />
              <Select
                value={channelFilter}
                onValueChange={(v) => {
                  setChannelFilter(v)
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
              >
                <SelectTrigger
                  aria-label='Filter link channel'
                  className='h-9 w-40'
                >
                  <SelectValue placeholder='Channel' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All channels</SelectItem>
                  <SelectItem value='YouTube'>YouTube</SelectItem>
                  <SelectItem value='Blog SEO'>Blog SEO</SelectItem>
                  <SelectItem value='Newsletter'>Newsletter</SelectItem>
                  <SelectItem value='Social'>Social</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className='space-y-4'>
            {table.getRowModel().rows.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No matching tracking links'
                description='Adjust your channel filter or search query.'
                actionLabel='Reset filters'
                onAction={() => {
                  setStatusTab('all')
                  setChannelFilter('all')
                  setSearchQuery('')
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
                    <SelectItem value='YouTube'>YouTube</SelectItem>
                    <SelectItem value='Blog SEO'>Blog SEO</SelectItem>
                    <SelectItem value='Newsletter'>Newsletter</SelectItem>
                    <SelectItem value='Social'>Social</SelectItem>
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
