import { useMemo, useRef, useState } from 'react'
import { format } from 'date-fns'
import { Link } from '@tanstack/react-router'
import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  Check,
  Clock,
  Download,
  MapPin,
  PackageCheck,
  Plus,
  Search,
  Truck,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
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
import { Progress } from '@/components/ui/progress'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BarList } from '@/components/dashboard/bar-list'
import { ChartCard } from '@/components/dashboard/chart-card'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  DELIVERIES_SERIES_BY_PERIOD,
  DOCK_TIME_SLOTS,
  type DockAppointmentRecord,
  type FleetVehicle,
  INITIAL_DOCK_APPOINTMENTS,
  INITIAL_FLEET,
  INITIAL_MAINTENANCE_COMPLIANCE,
  INITIAL_SHIPMENTS,
  type MaintenanceRecord,
  type ShipmentRecord,
  type ShipmentStatus,
  ZONE_ONTIME,
} from './logistics-data'
import { RouteMapSvg, getFleetStatusTone } from './route-map-svg'

function getShipmentTone(status: ShipmentStatus) {
  if (status === 'delivered') return 'success' as const
  if (status === 'exceptions') return 'failed' as const
  if (status === 'scheduled') return 'warning' as const
  return 'processing' as const
}

export function LogisticsOverview() {
  const [selectedId, setSelectedId] = useState(INITIAL_FLEET[0].id)
  const [period, setPeriod] = useState<'7d' | '14d'>('7d')
  const [alerts, setAlerts] = useState([
    { id: 'al-1', text: 'RFR-311 Cold Bay #4 temperature threshold verified' },
    { id: 'al-2', text: 'Port Gate B queue under 12 min SLA' },
  ])

  const fleetStatusCounts = useMemo(
    () => [
      {
        name: 'In Transit',
        value: INITIAL_FLEET.filter((v) => v.status === 'in-transit').length,
        fill: 'var(--chart-1)',
      },
      {
        name: 'Loading',
        value: INITIAL_FLEET.filter((v) => v.status === 'loading').length,
        fill: 'var(--chart-2)',
      },
      {
        name: 'Delayed',
        value: INITIAL_FLEET.filter((v) => v.status === 'delayed').length,
        fill: 'var(--chart-4)',
      },
      {
        name: 'Parked',
        value: INITIAL_FLEET.filter((v) => v.status === 'parked').length,
        fill: 'var(--chart-3)',
      },
      {
        name: 'Maintenance',
        value: INITIAL_FLEET.filter((v) => v.status === 'maintenance').length,
        fill: 'var(--chart-5)',
      },
    ],
    []
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Logistics Command'
          description='Metro corridor tracking, dispatch SLA alerts, zone performance, and active shipments.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <Button asChild size='sm' variant='outline'>
                <Link to='/dashboards/logistics/live-map'>Live map</Link>
              </Button>
              <Button asChild size='sm'>
                <Link to='/dashboards/logistics/shipments'>Shipments</Link>
              </Button>
            </div>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Active Fleet'
            value={`${INITIAL_FLEET.length} / 12`}
            delta='83.3% active utilization'
            deltaTone='positive'
            icon={<Truck className='size-4' />}
          />
          <KpiCard
            title='Deliveries Today'
            value='519'
            delta='+11.4% vs daily avg'
            deltaTone='positive'
            icon={<PackageCheck className='size-4' />}
          />
          <KpiCard
            title='On-time SLA'
            value='96.8%'
            delta='Zone targets met'
            deltaTone='positive'
            icon={<Clock className='size-4' />}
          />
          <KpiCard
            title='Open Exceptions'
            value={String(alerts.length)}
            delta='Requires operator ack'
            deltaTone={alerts.length > 0 ? 'negative' : 'positive'}
            icon={<MapPin className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-8'>
            <CardContent className='pt-6'>
              <RouteMapSvg
                vehicles={INITIAL_FLEET}
                selectedId={selectedId}
                onSelectVehicle={setSelectedId}
              />
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Live Dispatch Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-2.5'>
              {alerts.length === 0 ? (
                <p className='text-sm text-muted-foreground'>
                  All corridor exceptions acknowledged.
                </p>
              ) : (
                alerts.map((al) => (
                  <div
                    key={al.id}
                    className='flex items-start justify-between gap-2 rounded-md border p-3 text-xs'
                  >
                    <span>{al.text}</span>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-7 shrink-0 gap-1'
                      onClick={() => {
                        setAlerts((prev) => prev.filter((a) => a.id !== al.id))
                        toast.success('Acknowledged dispatch alert.')
                      }}
                    >
                      <Check className='size-3' aria-hidden='true' />
                      Ack
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-5'>
            <ChartCard
              title='Daily Deliveries Trend'
              description='Completed parcels vs exception delays'
              caption='Area chart showing daily completed deliveries across selected window'
              action={
                <Tabs
                  value={period}
                  onValueChange={(v) => setPeriod(v as '7d' | '14d')}
                >
                  <TabsList className='h-7'>
                    <TabsTrigger value='7d' className='px-2 text-xs'>
                      7d
                    </TabsTrigger>
                    <TabsTrigger value='14d' className='px-2 text-xs'>
                      14d
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              }
            >
              <ResponsiveContainer width='100%' height={220}>
                <AreaChart data={DELIVERIES_SERIES_BY_PERIOD[period]}>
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
                    isAnimationActive={false}
                    type='monotone'
                    dataKey='completed'
                    stroke='var(--primary)'
                    fill='var(--primary)'
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-4'>
            <ChartCard
              title='Fleet Status'
              description='Active units grouped by corridor state'
              caption='Donut chart breaking down vehicles across in-transit, loading, delayed, parked, and maintenance'
            >
              <div className='flex flex-col items-center gap-3 sm:flex-row'>
                <div className='h-[180px] w-full max-w-[180px]'>
                  <ResponsiveContainer width='100%' height={180}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={fleetStatusCounts}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={46}
                        outerRadius={70}
                        paddingAngle={3}
                      >
                        {fleetStatusCounts.map((item) => (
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
                <ul className='w-full space-y-1.5 text-xs'>
                  {fleetStatusCounts.map((item) => (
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

          <Card className='min-w-0 shadow-none lg:col-span-3'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                On-Time SLA by Zone
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BarList items={ZONE_ONTIME} />
            </CardContent>
          </Card>
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='flex flex-row items-center justify-between space-y-0'>
            <CardTitle className='text-base font-semibold'>
              Active Shipments
            </CardTitle>
            <Button asChild variant='ghost' size='sm' className='h-7 text-xs'>
              <Link to='/dashboards/logistics/shipments'>
                View all shipments
              </Link>
            </Button>
          </CardHeader>
          <CardContent className='px-0'>
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='ps-6'>Waybill</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Carrier</TableHead>
                    <TableHead>ETA</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className='pe-6 text-end'>Weight</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {INITIAL_SHIPMENTS.slice(0, 6).map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className='ps-6 font-medium'>
                        <Link
                          to='/dashboards/logistics/shipments'
                          className='hover:underline'
                        >
                          {s.id}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {s.origin} → {s.destination}
                      </TableCell>
                      <TableCell>{s.carrier}</TableCell>
                      <TableCell className='tabular-nums'>{s.eta}</TableCell>
                      <TableCell>
                        <StatusBadge
                          label={s.status}
                          tone={getShipmentTone(s.status)}
                        />
                      </TableCell>
                      <TableCell className='pe-6 text-end tabular-nums'>
                        {s.weightKg.toLocaleString('en-US')} kg
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </Main>
    </>
  )
}

export function LogisticsLiveMap() {
  const [selectedId, setSelectedId] = useState(INITIAL_FLEET[0].id)
  const [statusTab, setStatusTab] = useState('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(
    () =>
      INITIAL_FLEET.filter(
        (v) =>
          (statusTab === 'all' || v.status === statusTab) &&
          (v.unit.toLowerCase().includes(query.toLowerCase()) ||
            v.driver.toLowerCase().includes(query.toLowerCase()))
      ),
    [statusTab, query]
  )

  const effectiveSelectedId = filtered.some((v) => v.id === selectedId)
    ? selectedId
    : (filtered[0]?.id ?? '')

  const activeVehicle =
    filtered.find((v) => v.id === effectiveSelectedId) ?? null

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Live Fleet Map'
          description='Filter fleet units by dispatch status and inspect synchronized corridor telemetry.'
        />

        <Tabs
          value={statusTab}
          onValueChange={setStatusTab}
          className='space-y-4'
        >
          <TabsList className='flex h-auto flex-wrap justify-start gap-1'>
            <TabsTrigger value='all' className='gap-1.5 text-xs'>
              All <Badge variant='secondary'>{INITIAL_FLEET.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value='in-transit' className='gap-1.5 text-xs'>
              In Transit{' '}
              <Badge variant='secondary'>
                {INITIAL_FLEET.filter((v) => v.status === 'in-transit').length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value='delayed' className='gap-1.5 text-xs'>
              Delayed{' '}
              <Badge variant='secondary'>
                {INITIAL_FLEET.filter((v) => v.status === 'delayed').length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value='loading' className='gap-1.5 text-xs'>
              Loading{' '}
              <Badge variant='secondary'>
                {INITIAL_FLEET.filter((v) => v.status === 'loading').length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value='parked' className='gap-1.5 text-xs'>
              Parked{' '}
              <Badge variant='secondary'>
                {INITIAL_FLEET.filter((v) => v.status === 'parked').length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value='maintenance' className='gap-1.5 text-xs'>
              Maintenance{' '}
              <Badge variant='secondary'>
                {INITIAL_FLEET.filter((v) => v.status === 'maintenance').length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <div className='grid gap-4 lg:grid-cols-12'>
            <Card className='min-w-0 shadow-none lg:col-span-4'>
              <CardHeader className='space-y-2'>
                <CardTitle className='text-base font-semibold'>
                  Active Vehicles ({filtered.length})
                </CardTitle>
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search unit or driver...'
                  aria-label='Filter fleet vehicles'
                  className='h-8'
                />
              </CardHeader>
              <CardContent className='max-h-[420px] space-y-2 overflow-y-auto'>
                {filtered.length === 0 ? (
                  <DataState
                    variant='filtered-empty'
                    title='No matching vehicles'
                    description='Reset status tab or search filter to restore active vehicles.'
                    actionLabel='Reset filters'
                    onAction={() => {
                      setStatusTab('all')
                      setQuery('')
                    }}
                  />
                ) : (
                  filtered.map((v) => (
                    <button
                      key={v.id}
                      type='button'
                      onClick={() => setSelectedId(v.id)}
                      className={`w-full space-y-2 rounded-md border p-3 text-start text-xs ${
                        effectiveSelectedId === v.id
                          ? 'border-primary bg-primary/5'
                          : 'hover:bg-muted/40'
                      }`}
                    >
                      <div className='flex items-center justify-between gap-2'>
                        <div>
                          <div className='font-semibold'>{v.unit}</div>
                          <div className='text-muted-foreground'>
                            {v.driver} · {v.depot}
                          </div>
                        </div>
                        <StatusBadge
                          label={v.status}
                          tone={getFleetStatusTone(v.status)}
                        />
                      </div>
                      <div className='space-y-1'>
                        <div className='flex justify-between text-[11px] text-muted-foreground'>
                          <span>Route progress</span>
                          <span className='tabular-nums'>{v.progress}%</span>
                        </div>
                        <Progress value={v.progress} className='h-1.5' />
                      </div>
                    </button>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className='min-w-0 shadow-none lg:col-span-8'>
              <CardContent className='space-y-4 pt-6'>
                {activeVehicle ? (
                  <div className='flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/20 px-3 py-2 text-xs'>
                    <div>
                      <span className='font-semibold'>
                        {activeVehicle.unit}
                      </span>{' '}
                      · {activeVehicle.route}
                    </div>
                    <div className='text-muted-foreground tabular-nums'>
                      ETA {activeVehicle.eta} · {activeVehicle.type} (
                      {activeVehicle.progress}%)
                    </div>
                  </div>
                ) : null}
                <RouteMapSvg
                  vehicles={filtered}
                  selectedId={effectiveSelectedId}
                  onSelectVehicle={setSelectedId}
                />
              </CardContent>
            </Card>
          </div>
        </Tabs>
      </Main>
    </>
  )
}

export function LogisticsShipments() {
  const [shipments, setShipments] =
    useState<ShipmentRecord[]>(INITIAL_SHIPMENTS)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [open, setOpen] = useState(false)
  const [sheetShipment, setSheetShipment] = useState<ShipmentRecord | null>(
    null
  )
  const [origin, setOrigin] = useState('Port East')
  const [dest, setDest] = useState('')
  const [carrier, setCarrier] = useState('Volum Express')
  const [eta, setEta] = useState('Tomorrow · 11:00')
  const [weightInput, setWeightInput] = useState('640')
  const [formError, setFormError] = useState('')
  const waybillSeqRef = useRef(8913)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return shipments.filter(
      (s) =>
        (tab === 'all' || s.status === tab) &&
        (!q ||
          s.id.toLowerCase().includes(q) ||
          s.destination.toLowerCase().includes(q) ||
          s.origin.toLowerCase().includes(q) ||
          s.carrier.toLowerCase().includes(q))
    )
  }, [shipments, tab, query])

  const columns = useMemo<ColumnDef<ShipmentRecord>[]>(
    () => [
      {
        accessorKey: 'id',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Waybill' />
        ),
        cell: ({ row }) => (
          <button
            type='button'
            className='font-medium text-primary hover:underline'
            onClick={() => setSheetShipment(row.original)}
          >
            {row.original.id}
          </button>
        ),
      },
      {
        id: 'route',
        accessorFn: (row) => `${row.origin} -> ${row.destination}`,
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Route' />
        ),
        cell: ({ row }) => (
          <span>
            {row.original.origin} → {row.original.destination}
          </span>
        ),
      },
      {
        accessorKey: 'carrier',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Carrier' />
        ),
      },
      {
        accessorKey: 'eta',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='ETA' />
        ),
        cell: ({ row }) => (
          <span className='tabular-nums'>{row.original.eta}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.status}
            tone={getShipmentTone(row.original.status)}
          />
        ),
      },
      {
        accessorKey: 'weightKg',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Weight' />
        ),
        cell: ({ row }) => (
          <span className='font-medium tabular-nums'>
            {row.original.weightKg.toLocaleString('en-US')} kg
          </span>
        ),
      },
    ],
    []
  )

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } },
  })

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Shipments Manifest'
          description='Waybill status tabs, ETA sorting, detailed tracking drawer, and dispatch creation.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <Button
                type='button'
                variant='outline'
                size='sm'
                className='gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-shipments-demo.csv',
                    [
                      'id',
                      'origin',
                      'destination',
                      'carrier',
                      'eta',
                      'status',
                      'weight_kg',
                    ],
                    filtered.map((s) => [
                      s.id,
                      s.origin,
                      s.destination,
                      s.carrier,
                      s.eta,
                      s.status,
                      s.weightKg,
                    ])
                  )
                  toast.success(`Exported ${filtered.length} shipments (CSV).`)
                }}
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
              <Button
                type='button'
                size='sm'
                onClick={() => {
                  setFormError('')
                  setOpen(true)
                }}
                className='gap-1.5'
              >
                <Plus className='size-4' aria-hidden='true' />
                New shipment
              </Button>
            </div>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Total Waybills'
            value={String(shipments.length)}
            delta='Active manifest queue'
            deltaTone='neutral'
            icon={<PackageCheck className='size-4' />}
          />
          <KpiCard
            title='In Transit'
            value={String(
              shipments.filter(
                (s) =>
                  s.status === 'in-transit' || s.status === 'out-for-delivery'
              ).length
            )}
            delta='Corridor & last-mile vans'
            deltaTone='positive'
            icon={<Truck className='size-4' />}
          />
          <KpiCard
            title='Exceptions'
            value={String(
              shipments.filter((s) => s.status === 'exceptions').length
            )}
            delta='Diversion or inspection holds'
            deltaTone='negative'
            icon={<MapPin className='size-4' />}
          />
          <KpiCard
            title='Delivered'
            value={String(
              shipments.filter((s) => s.status === 'delivered').length
            )}
            delta='POD verified cleanly'
            deltaTone='positive'
            icon={<Check className='size-4' />}
          />
        </div>

        <Tabs value={tab} onValueChange={setTab} className='space-y-4'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <TabsList className='flex h-auto flex-wrap justify-start gap-1'>
              <TabsTrigger value='all' className='gap-1.5 text-xs'>
                All <Badge variant='secondary'>{shipments.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value='in-transit' className='gap-1.5 text-xs'>
                In transit{' '}
                <Badge variant='secondary'>
                  {shipments.filter((s) => s.status === 'in-transit').length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value='out-for-delivery' className='gap-1.5 text-xs'>
                Out for delivery{' '}
                <Badge variant='secondary'>
                  {
                    shipments.filter((s) => s.status === 'out-for-delivery')
                      .length
                  }
                </Badge>
              </TabsTrigger>
              <TabsTrigger value='exceptions' className='gap-1.5 text-xs'>
                Exceptions{' '}
                <Badge variant='secondary'>
                  {shipments.filter((s) => s.status === 'exceptions').length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value='scheduled' className='gap-1.5 text-xs'>
                Scheduled{' '}
                <Badge variant='secondary'>
                  {shipments.filter((s) => s.status === 'scheduled').length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value='delivered' className='gap-1.5 text-xs'>
                Delivered{' '}
                <Badge variant='secondary'>
                  {shipments.filter((s) => s.status === 'delivered').length}
                </Badge>
              </TabsTrigger>
            </TabsList>
            <div className='relative w-full sm:w-56'>
              <Search
                className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                aria-hidden='true'
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search waybill or city...'
                aria-label='Search shipments'
                className='h-9 ps-8'
              />
            </div>
          </div>

          <Card className='min-w-0 shadow-none'>
            <CardContent className='space-y-4 px-0 pt-4'>
              {filtered.length === 0 ? (
                <div className='px-6 pb-4'>
                  <DataState
                    variant='filtered-empty'
                    title='No matching shipments'
                    description='Reset status tabs or search query to inspect freight waybills.'
                    actionLabel='Reset filters'
                    onAction={() => {
                      setTab('all')
                      setQuery('')
                    }}
                  />
                </div>
              ) : (
                <>
                  <div className='overflow-x-auto'>
                    <Table>
                      <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                          <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => (
                              <TableHead
                                key={header.id}
                                className='first:ps-6 last:pe-6'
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
                          <TableRow key={row.original.id}>
                            {row.getVisibleCells().map((cell) => (
                              <TableCell
                                key={cell.id}
                                className='first:ps-6 last:pe-6'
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
                  <div className='px-4'>
                    <DataTablePagination table={table} />
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </Tabs>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Dispatch new shipment (Demo)</DialogTitle>
              <DialogDescription className='sr-only'>
                Create a freight waybill and assign carrier, ETA, and load
                weight.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-3'>
              <div className='grid grid-cols-2 gap-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='ship-origin'>Origin hub</Label>
                  <Input
                    id='ship-origin'
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='ship-dest'>Destination city</Label>
                  <Input
                    id='ship-dest'
                    value={dest}
                    onChange={(e) => {
                      setDest(e.target.value)
                      setFormError('')
                    }}
                    placeholder='Semarang Depot'
                  />
                </div>
              </div>
              <div className='grid grid-cols-3 gap-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='ship-carrier'>Carrier</Label>
                  <Input
                    id='ship-carrier'
                    value={carrier}
                    onChange={(e) => setCarrier(e.target.value)}
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='ship-weight'>Weight (kg)</Label>
                  <Input
                    id='ship-weight'
                    type='number'
                    min={1}
                    value={weightInput}
                    onChange={(e) => {
                      setWeightInput(e.target.value)
                      setFormError('')
                    }}
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='ship-eta'>ETA window</Label>
                  <Input
                    id='ship-eta'
                    value={eta}
                    onChange={(e) => setEta(e.target.value)}
                  />
                </div>
              </div>
              {formError && (
                <p className='text-xs font-medium text-destructive'>
                  {formError}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type='button'
                onClick={() => {
                  const weight = Number(weightInput)
                  if (!dest.trim()) {
                    setFormError('Destination city is required.')
                    return
                  }
                  if (!Number.isFinite(weight) || weight <= 0) {
                    setFormError('Weight must be greater than 0 kg.')
                    return
                  }
                  const nextId = `SHP-${waybillSeqRef.current}`
                  waybillSeqRef.current += 1
                  setShipments((prev) => [
                    {
                      id: nextId,
                      origin: origin.trim() || 'Port East',
                      destination: dest.trim(),
                      carrier: carrier.trim() || 'Volum Express',
                      eta: eta.trim() || 'Tomorrow',
                      status: 'in-transit',
                      weightKg: weight,
                      customer: 'Direct Dispatch Account',
                      notes: 'Created from manifest workbench',
                      checkpoints: [
                        {
                          time: 'Just now',
                          location: origin.trim() || 'Port East',
                          detail: 'Waybill registered & queued',
                        },
                      ],
                    },
                    ...prev,
                  ])
                  setDest('')
                  setOpen(false)
                  toast.success(`Created demo shipment ${nextId}.`)
                }}
              >
                Create shipment
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Sheet
          open={Boolean(sheetShipment)}
          onOpenChange={(isOpen) => {
            if (!isOpen) setSheetShipment(null)
          }}
        >
          <SheetContent className='sm:max-w-md'>
            {sheetShipment && (
              <>
                <SheetHeader>
                  <SheetTitle>Waybill {sheetShipment.id}</SheetTitle>
                  <SheetDescription>
                    {sheetShipment.origin} → {sheetShipment.destination} ·{' '}
                    {sheetShipment.carrier}
                  </SheetDescription>
                </SheetHeader>
                <div className='mt-6 space-y-4 text-sm'>
                  <div className='flex items-center justify-between rounded-md border p-3'>
                    <span className='text-muted-foreground'>Status</span>
                    <StatusBadge
                      label={sheetShipment.status}
                      tone={getShipmentTone(sheetShipment.status)}
                    />
                  </div>
                  <div className='grid grid-cols-2 gap-3 text-xs'>
                    <div className='rounded-md border p-3'>
                      <div className='text-muted-foreground'>Customer</div>
                      <div className='mt-0.5 font-semibold'>
                        {sheetShipment.customer}
                      </div>
                    </div>
                    <div className='rounded-md border p-3'>
                      <div className='text-muted-foreground'>Load weight</div>
                      <div className='mt-0.5 font-semibold tabular-nums'>
                        {sheetShipment.weightKg.toLocaleString('en-US')} kg
                      </div>
                    </div>
                    <div className='rounded-md border p-3'>
                      <div className='text-muted-foreground'>ETA window</div>
                      <div className='mt-0.5 font-semibold tabular-nums'>
                        {sheetShipment.eta}
                      </div>
                    </div>
                    <div className='rounded-md border p-3'>
                      <div className='text-muted-foreground'>Notes</div>
                      <div className='mt-0.5 font-medium'>
                        {sheetShipment.notes}
                      </div>
                    </div>
                  </div>
                  <div className='space-y-2'>
                    <h4 className='text-xs font-semibold tracking-wide text-muted-foreground uppercase'>
                      Tracking Checkpoints
                    </h4>
                    {sheetShipment.checkpoints.map((cp) => (
                      <div
                        key={`${cp.time}-${cp.location}`}
                        className='rounded-md border p-2.5 text-xs'
                      >
                        <div className='flex justify-between font-medium'>
                          <span>{cp.location}</span>
                          <span className='text-muted-foreground tabular-nums'>
                            {cp.time}
                          </span>
                        </div>
                        <p className='mt-0.5 text-muted-foreground'>
                          {cp.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </SheetContent>
        </Sheet>
      </Main>
    </>
  )
}

export function LogisticsAppointments() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 15))
  const [filterByDate, setFilterByDate] = useState(true)
  const [scopeTab, setScopeTab] = useState<
    'all' | 'today' | 'upcoming' | 'past'
  >('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [slot, setSlot] = useState(DOCK_TIME_SLOTS[0])
  const [bay, setBay] = useState('Bay A2 · Port East')
  const [carrier, setCarrier] = useState('Volum Express')
  const [aptType, setAptType] =
    useState<DockAppointmentRecord['type']>('Inbound')
  const [bookingError, setBookingError] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [rows, setRows] = useState<DockAppointmentRecord[]>(
    INITIAL_DOCK_APPOINTMENTS
  )
  const aptSeqRef = useRef(INITIAL_DOCK_APPOINTMENTS.length + 1)
  const bayInputRef = useRef<HTMLInputElement>(null)

  const anchorDateIso = '2026-12-15'
  const selectedIso = date ? format(date, 'yyyy-MM-dd') : null

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return rows.filter((row) => {
      if (scopeTab === 'today' && row.date !== anchorDateIso) return false
      if (scopeTab === 'upcoming' && row.date <= anchorDateIso) return false
      if (scopeTab === 'past' && row.date >= anchorDateIso) return false
      if (filterByDate && selectedIso && row.date !== selectedIso) return false
      if (q) {
        const hay =
          `${row.facility} ${row.carrier} ${row.shipmentId} ${row.type}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [rows, scopeTab, filterByDate, selectedIso, searchQuery])

  const columns = useMemo<ColumnDef<DockAppointmentRecord>[]>(
    () => [
      {
        accessorKey: 'date',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Date & time' />
        ),
        cell: ({ row }) => (
          <span className='tabular-nums'>
            {row.original.date} · {row.original.time}
          </span>
        ),
      },
      {
        accessorKey: 'shipmentId',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Shipment' />
        ),
        cell: ({ row }) => (
          <span className='font-medium'>{row.original.shipmentId}</span>
        ),
      },
      {
        accessorKey: 'facility',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Facility / Dock' />
        ),
      },
      {
        accessorKey: 'type',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Type' />
        ),
        cell: ({ row }) => <Badge variant='outline'>{row.original.type}</Badge>,
      },
      {
        accessorKey: 'carrier',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Carrier' />
        ),
      },
      {
        accessorKey: 'status',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.status}
            tone={
              row.original.status === 'checked-in' ||
              row.original.status === 'completed'
                ? 'success'
                : 'processing'
            }
          />
        ),
      },
    ],
    []
  )

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const handleBookSlot = () => {
    if (!bay.trim() || !carrier.trim()) {
      setBookingError('Facility dock and carrier name are required.')
      return
    }
    const targetIso = selectedIso ?? anchorDateIso
    const nextNum = aptSeqRef.current
    aptSeqRef.current += 1
    setRows((prev) => [
      {
        id: `APT-${nextNum}`,
        date: targetIso,
        time: slot,
        shipmentId: `SHP-${8820 + nextNum}`,
        facility: bay.trim(),
        type: aptType,
        carrier: carrier.trim(),
        status: 'scheduled',
      },
      ...prev,
    ])
    setBookingError('')
    toast.success(`Booked ${bay.trim()} on ${targetIso} at ${slot} (demo).`)
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Dock Appointments'
          description='Schedule warehouse receiving bays, filter appointments by date or status, and coordinate carrier windows.'
          actions={
            <Button
              type='button'
              size='sm'
              className='gap-1.5'
              onClick={() => bayInputRef.current?.focus()}
            >
              <Plus className='size-4' aria-hidden='true' />
              Schedule appointment
            </Button>
          }
        />

        <div className='grid gap-4 sm:grid-cols-3'>
          <KpiCard
            title='Total Bookings'
            value={String(rows.length)}
            delta='Across Port, North & South'
            deltaTone='neutral'
            icon={<Clock className='size-4' />}
          />
          <KpiCard
            title='Today (Dec 15)'
            value={String(rows.filter((r) => r.date === anchorDateIso).length)}
            delta='Receiving bays occupied'
            deltaTone='positive'
            icon={<Truck className='size-4' />}
          />
          <KpiCard
            title='Checked In'
            value={String(rows.filter((r) => r.status === 'checked-in').length)}
            delta='Active dock loading'
            deltaTone='positive'
            icon={<Check className='size-4' />}
          />
        </div>

        <Tabs
          value={scopeTab}
          onValueChange={(v) =>
            setScopeTab(v as 'all' | 'today' | 'upcoming' | 'past')
          }
          className='space-y-4'
        >
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <TabsList>
              <TabsTrigger value='all' className='gap-1.5 text-xs'>
                All <Badge variant='secondary'>{rows.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value='today' className='gap-1.5 text-xs'>
                Today{' '}
                <Badge variant='secondary'>
                  {rows.filter((r) => r.date === anchorDateIso).length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value='upcoming' className='gap-1.5 text-xs'>
                Upcoming{' '}
                <Badge variant='secondary'>
                  {rows.filter((r) => r.date > anchorDateIso).length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value='past' className='gap-1.5 text-xs'>
                Past{' '}
                <Badge variant='secondary'>
                  {rows.filter((r) => r.date < anchorDateIso).length}
                </Badge>
              </TabsTrigger>
            </TabsList>
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search dock, carrier, shipment...'
              aria-label='Search dock appointments'
              className='h-9 w-full sm:w-64'
            />
          </div>

          <div className='grid gap-4 lg:grid-cols-12'>
            <Card className='min-w-0 shadow-none lg:col-span-5'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Reserve Receiving Window
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <Calendar
                  mode='single'
                  selected={date}
                  onSelect={(next) => {
                    setDate(next)
                    setFilterByDate(true)
                  }}
                  className='rounded-md border p-2'
                />
                <div className='flex flex-wrap gap-1.5'>
                  {DOCK_TIME_SLOTS.map((t) => (
                    <Button
                      key={t}
                      type='button'
                      size='sm'
                      variant={slot === t ? 'default' : 'outline'}
                      onClick={() => setSlot(t)}
                      className='text-xs'
                    >
                      {t}
                    </Button>
                  ))}
                </div>
                <div className='grid gap-2 sm:grid-cols-2'>
                  <div className='space-y-1'>
                    <Label htmlFor='dock-bay-input' className='text-xs'>
                      Facility / Bay
                    </Label>
                    <Input
                      ref={bayInputRef}
                      id='dock-bay-input'
                      value={bay}
                      onChange={(e) => {
                        setBay(e.target.value)
                        setBookingError('')
                      }}
                      aria-label='Dock bay label'
                    />
                  </div>
                  <div className='space-y-1'>
                    <Label htmlFor='dock-carrier-input' className='text-xs'>
                      Carrier
                    </Label>
                    <Input
                      id='dock-carrier-input'
                      value={carrier}
                      onChange={(e) => {
                        setCarrier(e.target.value)
                        setBookingError('')
                      }}
                      aria-label='Appointment carrier'
                    />
                  </div>
                </div>
                <div className='flex items-end gap-2'>
                  <div className='flex-1 space-y-1'>
                    <Label className='text-xs'>Dock operation</Label>
                    <Select
                      value={aptType}
                      onValueChange={(v) =>
                        setAptType(v as DockAppointmentRecord['type'])
                      }
                    >
                      <SelectTrigger className='h-9'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='Inbound'>Inbound</SelectItem>
                        <SelectItem value='Outbound'>Outbound</SelectItem>
                        <SelectItem value='Cross-dock'>Cross-dock</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type='button' onClick={handleBookSlot}>
                    Book slot
                  </Button>
                </div>
                {bookingError && (
                  <p className='text-xs font-medium text-destructive'>
                    {bookingError}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className='min-w-0 shadow-none lg:col-span-7'>
              <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
                <div>
                  <CardTitle className='text-base font-semibold'>
                    Scheduled Bays
                  </CardTitle>
                  <p className='text-xs text-muted-foreground'>
                    {filterByDate && date
                      ? `Filtered to ${format(date, 'MMM dd, yyyy')}`
                      : 'Showing all scheduled receiving dates'}
                  </p>
                </div>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-7 text-xs'
                  onClick={() => setFilterByDate((prev) => !prev)}
                >
                  {filterByDate ? 'Show all dates' : 'Filter by selected date'}
                </Button>
              </CardHeader>
              <CardContent className='px-0'>
                {filtered.length === 0 ? (
                  <div className='px-6 pb-4'>
                    <DataState
                      variant='filtered-empty'
                      title='No dock appointments match'
                      description='Switch tabs, toggle date filtering, or book a new slot for this date.'
                      actionLabel='Show all bookings'
                      onAction={() => {
                        setFilterByDate(false)
                        setScopeTab('all')
                        setSearchQuery('')
                      }}
                    />
                  </div>
                ) : (
                  <div className='overflow-x-auto'>
                    <Table>
                      <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                          <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => (
                              <TableHead
                                key={header.id}
                                className='first:ps-6 last:pe-6'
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
                          <TableRow key={row.original.id}>
                            {row.getVisibleCells().map((cell) => (
                              <TableCell
                                key={cell.id}
                                className='first:ps-6 last:pe-6'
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
              </CardContent>
            </Card>
          </div>
        </Tabs>
      </Main>
    </>
  )
}

export function LogisticsFleet() {
  const [fleet, setFleet] = useState<FleetVehicle[]>(INITIAL_FLEET)
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>(
    INITIAL_MAINTENANCE_COMPLIANCE
  )
  const [vehicleSearch, setVehicleSearch] = useState('')
  const [maintenanceSearch, setMaintenanceSearch] = useState('')
  const [driverSearch, setDriverSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [depotFilter, setDepotFilter] = useState('all')

  const [addOpen, setAddOpen] = useState(false)
  const [newUnit, setNewUnit] = useState('')
  const [newDriver, setNewDriver] = useState('')
  const [newPlate, setNewPlate] = useState('')
  const [newType, setNewType] = useState<FleetVehicle['type']>('Electric Van')
  const [newDepot, setNewDepot] = useState<FleetVehicle['depot']>('Port East')
  const [addError, setAddError] = useState('')
  const vehicleSeqRef = useRef(501)

  const filtered = useMemo(() => {
    const q = vehicleSearch.trim().toLowerCase()
    return fleet.filter(
      (v) =>
        (statusFilter === 'all' || v.status === statusFilter) &&
        (typeFilter === 'all' || v.type === typeFilter) &&
        (depotFilter === 'all' || v.depot === depotFilter) &&
        (!q ||
          v.unit.toLowerCase().includes(q) ||
          v.driver.toLowerCase().includes(q) ||
          v.plate.toLowerCase().includes(q))
    )
  }, [fleet, vehicleSearch, statusFilter, typeFilter, depotFilter])

  const filteredMaintenance = useMemo(() => {
    const q = maintenanceSearch.trim().toLowerCase()
    if (!q) return maintenance
    return maintenance.filter(
      (m) =>
        m.unit.toLowerCase().includes(q) ||
        m.item.toLowerCase().includes(q) ||
        m.vehicleId.toLowerCase().includes(q)
    )
  }, [maintenance, maintenanceSearch])

  const filteredDrivers = useMemo(() => {
    const q = driverSearch.trim().toLowerCase()
    if (!q) return fleet
    return fleet.filter(
      (v) =>
        v.driver.toLowerCase().includes(q) ||
        v.unit.toLowerCase().includes(q) ||
        v.depot.toLowerCase().includes(q)
    )
  }, [fleet, driverSearch])

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Fleet & Drivers'
          description='Filter vehicles across status, class, and depot, track compliance renewals, and manage drivers.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <Button
                type='button'
                variant='outline'
                size='sm'
                className='gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-fleet-roster.csv',
                    [
                      'id',
                      'unit',
                      'type',
                      'depot',
                      'driver',
                      'plate',
                      'status',
                    ],
                    filtered.map((v) => [
                      v.id,
                      v.unit,
                      v.type,
                      v.depot,
                      v.driver,
                      v.plate,
                      v.status,
                    ])
                  )
                  toast.success(
                    `Exported ${filtered.length} fleet units (CSV).`
                  )
                }}
              >
                <Download className='size-4' aria-hidden='true' />
                Export CSV
              </Button>
              <Button
                type='button'
                size='sm'
                className='gap-1.5'
                onClick={() => {
                  setAddError('')
                  setAddOpen(true)
                }}
              >
                <Plus className='size-4' aria-hidden='true' />
                Add vehicle
              </Button>
            </div>
          }
        />

        <Tabs defaultValue='vehicles' className='space-y-4'>
          <TabsList>
            <TabsTrigger value='vehicles'>
              Vehicles ({fleet.length})
            </TabsTrigger>
            <TabsTrigger value='drivers'>
              Drivers Directory ({fleet.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value='vehicles' className='space-y-4'>
            <div className='flex flex-wrap gap-2'>
              <Input
                value={vehicleSearch}
                onChange={(e) => setVehicleSearch(e.target.value)}
                placeholder='Search vehicle, plate, driver...'
                aria-label='Search fleet vehicles'
                className='h-9 w-full sm:w-56'
              />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger
                  aria-label='Filter vehicle status'
                  className='h-9 w-36'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All statuses</SelectItem>
                  <SelectItem value='in-transit'>In transit</SelectItem>
                  <SelectItem value='delayed'>Delayed</SelectItem>
                  <SelectItem value='loading'>Loading</SelectItem>
                  <SelectItem value='parked'>Parked</SelectItem>
                  <SelectItem value='maintenance'>Maintenance</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger
                  aria-label='Filter vehicle type'
                  className='h-9 w-40'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All types</SelectItem>
                  <SelectItem value='Semi Truck'>Semi Truck</SelectItem>
                  <SelectItem value='Electric Van'>Electric Van</SelectItem>
                  <SelectItem value='Reefer'>Reefer</SelectItem>
                </SelectContent>
              </Select>
              <Select value={depotFilter} onValueChange={setDepotFilter}>
                <SelectTrigger
                  aria-label='Filter vehicle depot'
                  className='h-9 w-40'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All depots</SelectItem>
                  <SelectItem value='Port East'>Port East</SelectItem>
                  <SelectItem value='North Hub'>North Hub</SelectItem>
                  <SelectItem value='Metro South'>Metro South</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card className='min-w-0 shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Active Fleet Roster
                </CardTitle>
              </CardHeader>
              <CardContent className='px-0'>
                {filtered.length === 0 ? (
                  <div className='px-6 pb-4'>
                    <DataState
                      variant='filtered-empty'
                      title='No matching vehicles'
                      description='Adjust or reset status, class, depot, or search filters to view fleet units.'
                      actionLabel='Reset filters'
                      onAction={() => {
                        setVehicleSearch('')
                        setStatusFilter('all')
                        setTypeFilter('all')
                        setDepotFilter('all')
                      }}
                    />
                  </div>
                ) : (
                  <div className='overflow-x-auto'>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className='ps-6'>Vehicle</TableHead>
                          <TableHead>Class</TableHead>
                          <TableHead>Depot</TableHead>
                          <TableHead>Driver</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className='pe-6 text-end'>
                            Action
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filtered.map((v) => (
                          <TableRow key={v.id}>
                            <TableCell className='ps-6 font-medium'>
                              <div>{v.unit}</div>
                              <div className='text-xs text-muted-foreground'>
                                {v.plate}
                              </div>
                            </TableCell>
                            <TableCell>{v.type}</TableCell>
                            <TableCell>{v.depot}</TableCell>
                            <TableCell>{v.driver}</TableCell>
                            <TableCell>
                              <StatusBadge
                                label={v.status}
                                tone={getFleetStatusTone(v.status)}
                              />
                            </TableCell>
                            <TableCell className='pe-6 text-end'>
                              <Button
                                type='button'
                                size='sm'
                                variant='outline'
                                disabled={v.status === 'maintenance'}
                                onClick={() => {
                                  setFleet((prev) =>
                                    prev.map((item) =>
                                      item.id === v.id
                                        ? { ...item, status: 'maintenance' }
                                        : item
                                    )
                                  )
                                  toast.success(
                                    `Scheduled maintenance for ${v.unit}.`
                                  )
                                }}
                              >
                                Schedule service
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className='min-w-0 shadow-none'>
              <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
                <CardTitle className='text-base font-semibold'>
                  Maintenance & compliance
                </CardTitle>
                <Input
                  value={maintenanceSearch}
                  onChange={(e) => setMaintenanceSearch(e.target.value)}
                  placeholder='Search permits or unit...'
                  aria-label='Search maintenance compliance'
                  className='h-8 w-56 text-xs'
                />
              </CardHeader>
              <CardContent className='px-0'>
                {filteredMaintenance.length === 0 ? (
                  <div className='px-6 pb-4'>
                    <DataState
                      variant='filtered-empty'
                      title='No matching compliance records'
                      description='Clear maintenance search to view upcoming permit renewals.'
                      actionLabel='Reset search'
                      onAction={() => setMaintenanceSearch('')}
                    />
                  </div>
                ) : (
                  <div className='overflow-x-auto'>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className='ps-6'>Vehicle</TableHead>
                          <TableHead>Requirement</TableHead>
                          <TableHead>Due Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className='pe-6 text-end'>
                            Renewal
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredMaintenance.map((m) => (
                          <TableRow key={m.id}>
                            <TableCell className='ps-6 font-medium'>
                              {m.unit}
                            </TableCell>
                            <TableCell>{m.item}</TableCell>
                            <TableCell className='tabular-nums'>
                              {m.dueDate}
                            </TableCell>
                            <TableCell>
                              <StatusBadge
                                label={m.status}
                                tone={
                                  m.status === 'compliant' ||
                                  m.status === 'in-renewal'
                                    ? 'success'
                                    : m.status === 'overdue'
                                      ? 'failed'
                                      : 'warning'
                                }
                              />
                            </TableCell>
                            <TableCell className='pe-6 text-end'>
                              <Button
                                type='button'
                                size='sm'
                                variant='outline'
                                disabled={
                                  m.status === 'compliant' ||
                                  m.status === 'in-renewal'
                                }
                                onClick={() => {
                                  setMaintenance((prev) =>
                                    prev.map((row) =>
                                      row.id === m.id
                                        ? { ...row, status: 'in-renewal' }
                                        : row
                                    )
                                  )
                                  toast.success(
                                    `Started compliance renewal for ${m.unit}.`
                                  )
                                }}
                              >
                                Start renewal
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='drivers' className='space-y-4'>
            <Card className='min-w-0 shadow-none'>
              <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
                <CardTitle className='text-base font-semibold'>
                  Drivers Directory
                </CardTitle>
                <Input
                  value={driverSearch}
                  onChange={(e) => setDriverSearch(e.target.value)}
                  placeholder='Search driver, unit, depot...'
                  aria-label='Search drivers'
                  className='h-8 w-56 text-xs'
                />
              </CardHeader>
              <CardContent className='px-0'>
                {filteredDrivers.length === 0 ? (
                  <div className='px-6 pb-4'>
                    <DataState
                      variant='filtered-empty'
                      title='No matching drivers'
                      description='Reset driver directory query to inspect certified operators.'
                      actionLabel='Reset search'
                      onAction={() => setDriverSearch('')}
                    />
                  </div>
                ) : (
                  <div className='overflow-x-auto'>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className='ps-6'>Driver</TableHead>
                          <TableHead>Assigned Vehicle</TableHead>
                          <TableHead>Depot</TableHead>
                          <TableHead>License Class</TableHead>
                          <TableHead>Expiry</TableHead>
                          <TableHead className='pe-6'>Compliance</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredDrivers.map((v) => (
                          <TableRow key={`drv-${v.id}`}>
                            <TableCell className='ps-6 font-medium'>
                              {v.driver}
                            </TableCell>
                            <TableCell>{v.unit}</TableCell>
                            <TableCell>{v.depot}</TableCell>
                            <TableCell>{v.licenseClass}</TableCell>
                            <TableCell className='tabular-nums'>
                              {v.licenseExpiry}
                            </TableCell>
                            <TableCell className='pe-6'>
                              <StatusBadge
                                label={v.complianceStatus}
                                tone={
                                  v.complianceStatus === 'compliant'
                                    ? 'success'
                                    : v.complianceStatus === 'overdue'
                                      ? 'failed'
                                      : 'warning'
                                }
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent className='sm:max-w-md'>
            <DialogHeader>
              <DialogTitle>Add vehicle to fleet (Demo)</DialogTitle>
              <DialogDescription>
                Register a fleet unit and assign its depot and primary driver.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-3'>
              <div className='grid grid-cols-2 gap-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='fleet-unit'>Vehicle unit</Label>
                  <Input
                    id='fleet-unit'
                    value={newUnit}
                    onChange={(e) => {
                      setNewUnit(e.target.value)
                      setAddError('')
                    }}
                    placeholder='Scania P360 · #501'
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='fleet-plate'>License plate</Label>
                  <Input
                    id='fleet-plate'
                    value={newPlate}
                    onChange={(e) => setNewPlate(e.target.value)}
                    placeholder='B 5501 VLM'
                  />
                </div>
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='fleet-driver'>Assigned driver</Label>
                <Input
                  id='fleet-driver'
                  value={newDriver}
                  onChange={(e) => {
                    setNewDriver(e.target.value)
                    setAddError('')
                  }}
                  placeholder='Budi Santoso'
                />
              </div>
              <div className='grid grid-cols-2 gap-3'>
                <div className='space-y-1.5'>
                  <Label>Vehicle class</Label>
                  <Select
                    value={newType}
                    onValueChange={(v) => setNewType(v as FleetVehicle['type'])}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='Semi Truck'>Semi Truck</SelectItem>
                      <SelectItem value='Electric Van'>Electric Van</SelectItem>
                      <SelectItem value='Reefer'>Reefer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-1.5'>
                  <Label>Home depot</Label>
                  <Select
                    value={newDepot}
                    onValueChange={(v) =>
                      setNewDepot(v as FleetVehicle['depot'])
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='Port East'>Port East</SelectItem>
                      <SelectItem value='North Hub'>North Hub</SelectItem>
                      <SelectItem value='Metro South'>Metro South</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {addError && (
                <p className='text-xs font-medium text-destructive'>
                  {addError}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setAddOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type='button'
                onClick={() => {
                  if (!newUnit.trim() || !newDriver.trim()) {
                    setAddError('Vehicle unit name and driver are required.')
                    return
                  }
                  const seq = vehicleSeqRef.current
                  vehicleSeqRef.current += 1
                  setFleet((prev) => [
                    {
                      id: `VHC-${seq}`,
                      unit: newUnit.trim(),
                      driver: newDriver.trim(),
                      route: `${newDepot} Staging`,
                      status: 'parked',
                      type: newType,
                      depot: newDepot,
                      eta: 'Standby',
                      progress: 100,
                      plate: newPlate.trim() || `B ${seq} VLM`,
                      licenseClass:
                        newType === 'Electric Van'
                          ? 'Class C EV'
                          : 'Class A CDL',
                      licenseExpiry: '2027-10-01',
                      complianceStatus: 'compliant',
                      x: 180 + (seq % 4) * 65,
                      y: 130 + (seq % 3) * 45,
                    },
                    ...prev,
                  ])
                  setNewUnit('')
                  setNewDriver('')
                  setNewPlate('')
                  setAddOpen(false)
                  toast.success(`Registered ${newUnit.trim()} in fleet roster.`)
                }}
              >
                Save vehicle
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
