import { useMemo, useState } from 'react'
import { format } from 'date-fns'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BarList } from '@/components/dashboard/bar-list'
import { ChartCard } from '@/components/dashboard/chart-card'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  DELIVERIES_SERIES,
  DOCK_TIME_SLOTS,
  INITIAL_FLEET,
  INITIAL_SHIPMENTS,
  ZONE_ONTIME,
} from './logistics-data'
import { RouteMapSvg } from './route-map-svg'

export function LogisticsOverview() {
  const [selectedId, setSelectedId] = useState(INITIAL_FLEET[0].id)
  const [alerts, setAlerts] = useState([
    { id: 'al-1', text: 'RFR-311 Cold Bay #4 temperature threshold verified' },
    { id: 'al-2', text: 'Port Gate B queue under 12 min SLA' },
  ])

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Logistics Command'
          description='Metro corridor tracking, dispatch SLA alerts, zone performance, and active shipments.'
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Active Fleet'
            value='38 / 42'
            delta='90.5% utilization'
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
          <div className='min-w-0 lg:col-span-7'>
            <ChartCard
              title='Daily Deliveries Trend'
              description='Completed parcels vs exception delays'
              caption='Area chart showing daily completed deliveries across five weekdays'
            >
              <ResponsiveContainer width='100%' height={220}>
                <AreaChart data={DELIVERIES_SERIES}>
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

          <Card className='min-w-0 shadow-none lg:col-span-5'>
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

  const activeVehicle =
    INITIAL_FLEET.find((v) => v.id === selectedId) ?? INITIAL_FLEET[0]

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Live Fleet Map'
          description='Filter fleet units by dispatch status and inspect active corridor telemetry.'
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
            <TabsTrigger value='loading' className='gap-1.5 text-xs'>
              Loading{' '}
              <Badge variant='secondary'>
                {INITIAL_FLEET.filter((v) => v.status === 'loading').length}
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
                  Active Vehicles
                </CardTitle>
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search unit or driver...'
                  aria-label='Filter fleet vehicles'
                  className='h-8'
                />
              </CardHeader>
              <CardContent className='space-y-2'>
                {filtered.length === 0 ? (
                  <p className='text-xs text-muted-foreground'>
                    No matching vehicles.
                  </p>
                ) : (
                  filtered.map((v) => (
                    <button
                      key={v.id}
                      type='button'
                      onClick={() => setSelectedId(v.id)}
                      className={`flex w-full items-center justify-between rounded-md border p-3 text-start text-xs ${
                        selectedId === v.id
                          ? 'border-primary bg-primary/5'
                          : 'hover:bg-muted/40'
                      }`}
                    >
                      <div>
                        <div className='font-semibold'>{v.unit}</div>
                        <div className='text-muted-foreground'>
                          {v.driver} · {v.depot}
                        </div>
                      </div>
                      <StatusBadge
                        label={v.status}
                        tone={
                          v.status === 'in-transit'
                            ? 'success'
                            : v.status === 'loading'
                              ? 'processing'
                              : 'warning'
                        }
                      />
                    </button>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className='min-w-0 shadow-none lg:col-span-8'>
              <CardContent className='space-y-4 pt-6'>
                <div className='flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/20 px-3 py-2 text-xs'>
                  <div>
                    <span className='font-semibold'>{activeVehicle.unit}</span>{' '}
                    · {activeVehicle.route}
                  </div>
                  <div className='text-muted-foreground tabular-nums'>
                    ETA {activeVehicle.eta} · {activeVehicle.type}
                  </div>
                </div>
                <RouteMapSvg
                  vehicles={INITIAL_FLEET}
                  selectedId={selectedId}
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
  const [shipments, setShipments] = useState(INITIAL_SHIPMENTS)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [dest, setDest] = useState('')
  const [waybillSeq, setWaybillSeq] = useState(8900)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return shipments.filter(
      (s) =>
        (tab === 'all' || s.status === tab) &&
        (!q ||
          s.id.toLowerCase().includes(q) ||
          s.destination.toLowerCase().includes(q) ||
          s.carrier.toLowerCase().includes(q))
    )
  }, [shipments, tab, query])

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Shipments Manifest'
          description='Waybill status, route weights, and courier handoffs.'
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
                      'status',
                      'weight_kg',
                    ],
                    filtered.map((s) => [
                      s.id,
                      s.origin,
                      s.destination,
                      s.carrier,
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
                onClick={() => setOpen(true)}
                className='gap-1.5'
              >
                <Plus className='size-4' aria-hidden='true' />
                New shipment
              </Button>
            </div>
          }
        />

        <Tabs value={tab} onValueChange={setTab} className='space-y-4'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <TabsList>
              <TabsTrigger value='all'>All</TabsTrigger>
              <TabsTrigger value='in-transit'>In Transit</TabsTrigger>
              <TabsTrigger value='delivered'>Delivered</TabsTrigger>
              <TabsTrigger value='delayed'>Delayed</TabsTrigger>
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
            <CardContent className='px-0 pt-4'>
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
                <div className='overflow-x-auto'>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='ps-6'>Waybill</TableHead>
                        <TableHead>Route</TableHead>
                        <TableHead>Carrier</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className='pe-6 text-end'>Weight</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell className='ps-6 font-medium'>
                            {s.id}
                          </TableCell>
                          <TableCell>
                            {s.origin} → {s.destination}
                          </TableCell>
                          <TableCell>{s.carrier}</TableCell>
                          <TableCell>
                            <StatusBadge
                              label={s.status}
                              tone={
                                s.status === 'delivered'
                                  ? 'success'
                                  : s.status === 'delayed'
                                    ? 'failed'
                                    : 'processing'
                              }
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
              )}
            </CardContent>
          </Card>
        </Tabs>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Dispatch new shipment (Demo)</DialogTitle>
              <DialogDescription className='sr-only'>
                Create a freight waybill and assign an in-transit destination.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-2'>
              <Label htmlFor='ship-dest'>Destination city</Label>
              <Input
                id='ship-dest'
                value={dest}
                onChange={(e) => setDest(e.target.value)}
                placeholder='Semarang Depot'
              />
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
                  if (!dest.trim()) return
                  setShipments((prev) => [
                    {
                      id: `SHP-${waybillSeq}`,
                      origin: 'Port East',
                      destination: dest.trim(),
                      carrier: 'Volum Express',
                      status: 'in-transit',
                      weightKg: 640,
                    },
                    ...prev,
                  ])
                  setWaybillSeq((n) => n + 1)
                  setDest('')
                  setOpen(false)
                  toast.success('Created demo shipment manifest.')
                }}
              >
                Create shipment
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}

export function LogisticsAppointments() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 15))
  const [slot, setSlot] = useState(DOCK_TIME_SLOTS[0])
  const [bay, setBay] = useState('Bay A2')
  const [rows, setRows] = useState([
    {
      dock: 'Bay A1',
      carrier: 'Volum Express',
      time: '08:00 AM',
      status: 'checked-in' as const,
    },
    {
      dock: 'Bay B4',
      carrier: 'Pacific Freight',
      time: '10:00 AM',
      status: 'scheduled' as const,
    },
  ])

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Dock Appointments'
          description='Schedule warehouse receiving bays and inspect arrival windows.'
        />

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
                onSelect={setDate}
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
              <div className='flex gap-2'>
                <Input
                  value={bay}
                  onChange={(e) => setBay(e.target.value)}
                  aria-label='Dock bay label'
                />
                <Button
                  type='button'
                  onClick={() => {
                    setRows((prev) => [
                      {
                        dock: bay.trim() || 'Bay A2',
                        carrier: 'Reserved Carrier',
                        time: slot,
                        status: 'scheduled',
                      },
                      ...prev,
                    ])
                    toast.success(`Booked ${bay} at ${slot} (demo).`)
                  }}
                >
                  Book slot
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-7'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Scheduled Bays
              </CardTitle>
              <p className='text-xs text-muted-foreground'>
                {date
                  ? `Receiving bays for ${format(date, 'MMM dd, yyyy')}`
                  : 'Select a receiving date'}
              </p>
            </CardHeader>
            <CardContent className='px-0'>
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Dock</TableHead>
                      <TableHead>Carrier</TableHead>
                      <TableHead>Window</TableHead>
                      <TableHead className='pe-6'>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((r, idx) => (
                      <TableRow key={`${r.dock}-${idx}`}>
                        <TableCell className='ps-6 font-medium'>
                          {r.dock}
                        </TableCell>
                        <TableCell>{r.carrier}</TableCell>
                        <TableCell className='tabular-nums'>{r.time}</TableCell>
                        <TableCell className='pe-6'>
                          <StatusBadge
                            label={r.status}
                            tone={
                              r.status === 'checked-in'
                                ? 'success'
                                : 'processing'
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}

export function LogisticsFleet() {
  const [fleet, setFleet] = useState(INITIAL_FLEET)
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [depotFilter, setDepotFilter] = useState('all')

  const filtered = useMemo(
    () =>
      fleet.filter(
        (v) =>
          (statusFilter === 'all' || v.status === statusFilter) &&
          (typeFilter === 'all' || v.type === typeFilter) &&
          (depotFilter === 'all' || v.depot === depotFilter)
      ),
    [fleet, statusFilter, typeFilter, depotFilter]
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Fleet & Drivers'
          description='Filter vehicles across status, class, and depot or schedule maintenance.'
        />

        <Tabs defaultValue='vehicles' className='space-y-4'>
          <TabsList>
            <TabsTrigger value='vehicles'>Vehicles</TabsTrigger>
            <TabsTrigger value='drivers'>Drivers Directory</TabsTrigger>
          </TabsList>

          <TabsContent value='vehicles' className='space-y-4'>
            <div className='flex flex-wrap gap-2'>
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
                  <SelectItem value='loading'>Loading</SelectItem>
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
              <CardContent className='px-0 pt-4'>
                <div className='overflow-x-auto'>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='ps-6'>Vehicle</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Depot</TableHead>
                        <TableHead>Driver</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className='pe-6 text-end'>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((v) => (
                        <TableRow key={v.id}>
                          <TableCell className='ps-6 font-medium'>
                            {v.unit}
                          </TableCell>
                          <TableCell>{v.type}</TableCell>
                          <TableCell>{v.depot}</TableCell>
                          <TableCell>{v.driver}</TableCell>
                          <TableCell>
                            <StatusBadge
                              label={v.status}
                              tone={
                                v.status === 'in-transit'
                                  ? 'success'
                                  : v.status === 'loading'
                                    ? 'processing'
                                    : 'warning'
                              }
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
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='drivers'>
            <Card className='shadow-none'>
              <CardContent className='grid gap-3 pt-6 md:grid-cols-2'>
                {fleet.map((v) => (
                  <div
                    key={v.id}
                    className='flex items-center justify-between rounded-md border p-3.5 text-sm'
                  >
                    <div>
                      <div className='font-semibold'>{v.driver}</div>
                      <div className='text-xs text-muted-foreground'>
                        Assigned: {v.unit} ({v.depot})
                      </div>
                    </div>
                    <StatusBadge label='Active CDL' tone='success' />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}
