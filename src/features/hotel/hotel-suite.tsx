import { useMemo, useState } from 'react'
import {
  BedDouble,
  CalendarCheck,
  DollarSign,
  Download,
  LayoutGrid,
  List,
  Plus,
  TrendingUp,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { cn } from '@/lib/utils'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ChartCard } from '@/components/dashboard/chart-card'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  HOTEL_RESERVATION_CHANNELS,
  HOTEL_REVENUE_SERIES,
  HOTEL_ROOM_SLOTS,
  INITIAL_HOTEL_BOOKINGS,
  SLOT_HOURS,
} from './hotel-data'

type HotelBookingRow = {
  id: string
  guest: string
  room: string
  checkIn: string
  nights: number
  total: number
  status: 'checked-in' | 'confirmed' | 'pending'
}

export function HotelOverview() {
  const [bookings, setBookings] = useState<HotelBookingRow[]>(
    INITIAL_HOTEL_BOOKINGS
  )
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [open, setOpen] = useState(false)
  const [guest, setGuest] = useState('')
  const [room, setRoom] = useState('Deluxe 210')
  const [bookingSeq, setBookingSeq] = useState(910)

  const filtered = useMemo(
    () =>
      bookings.filter(
        (b) =>
          (statusFilter === 'all' || b.status === statusFilter) &&
          (b.guest.toLowerCase().includes(query.toLowerCase()) ||
            b.room.toLowerCase().includes(query.toLowerCase()))
      ),
    [bookings, statusFilter, query]
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Hotel Hospitality'
          description='Occupancy performance, ADR, booking channels, and front-desk arrivals.'
          actions={
            <div className='flex flex-wrap gap-2'>
              <Button
                type='button'
                variant='outline'
                className='h-9 gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-hotel-bookings.csv',
                    [
                      'id',
                      'guest',
                      'room',
                      'checkIn',
                      'nights',
                      'status',
                      'total',
                    ],
                    filtered.map((b) => [
                      b.id,
                      b.guest,
                      b.room,
                      b.checkIn,
                      b.nights,
                      b.status,
                      b.total,
                    ])
                  )
                  toast.success('Exported hotel reservations (CSV).')
                }}
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
              <Button
                type='button'
                onClick={() => setOpen(true)}
                className='h-9 gap-1.5'
              >
                <Plus className='size-4' aria-hidden='true' />
                Add booking
              </Button>
            </div>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Room Occupancy'
            value='86.4%'
            delta='+5.2 pts vs last month'
            deltaTone='positive'
            icon={<BedDouble className='size-4' />}
          />
          <KpiCard
            title='Average Daily Rate'
            value='$264'
            delta='+$18 seasonal uplift'
            deltaTone='positive'
            icon={<DollarSign className='size-4' />}
          />
          <KpiCard
            title='RevPAR'
            value='$228'
            delta='+9.4% year over year'
            deltaTone='positive'
            icon={<TrendingUp className='size-4' />}
          />
          <KpiCard
            title='Check-ins Today'
            value='34'
            delta='8 VIP suites ready'
            deltaTone='neutral'
            icon={<CalendarCheck className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-5'>
            <ChartCard
              title='Reservations by Channel'
              description='Direct vs OTA partner bookings'
              caption='Donut chart showing reservation shares by booking channel'
            >
              <div className='flex flex-col items-center gap-4 sm:flex-row'>
                <div className='h-[190px] w-full max-w-[190px]'>
                  <ResponsiveContainer width='100%' height={190}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={HOTEL_RESERVATION_CHANNELS}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={50}
                        outerRadius={76}
                        paddingAngle={3}
                      >
                        {HOTEL_RESERVATION_CHANNELS.map((c) => (
                          <Cell key={c.name} fill={c.fill} />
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
                  {HOTEL_RESERVATION_CHANNELS.map((c) => (
                    <li
                      key={c.name}
                      className='flex items-center justify-between gap-2'
                    >
                      <span className='flex items-center gap-2 text-muted-foreground'>
                        <span
                          className='size-2.5 rounded-full'
                          style={{ backgroundColor: c.fill }}
                          aria-hidden='true'
                        />
                        {c.name}
                      </span>
                      <span className='font-medium tabular-nums'>
                        {c.value}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-7'>
            <ChartCard
              title='Campaign & Room Revenue'
              description='Monthly direct campaign lift vs total room revenue'
              caption='Bar and area trend charts of monthly hotel room revenue and direct campaign conversions'
            >
              <div className='grid gap-4 sm:grid-cols-2'>
                <ResponsiveContainer width='100%' height={210}>
                  <AreaChart data={HOTEL_REVENUE_SERIES}>
                    <XAxis
                      dataKey='month'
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
                      dataKey='campaign'
                      name='Campaign'
                      stroke='var(--chart-2)'
                      fill='var(--chart-2)'
                      fillOpacity={0.22}
                    />
                  </AreaChart>
                </ResponsiveContainer>
                <ResponsiveContainer width='100%' height={210}>
                  <BarChart data={HOTEL_REVENUE_SERIES}>
                    <XAxis
                      dataKey='month'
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
                      dataKey='revenue'
                      name='Revenue'
                      fill='var(--primary)'
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
            <CardTitle className='text-base font-semibold'>
              Booking List
            </CardTitle>
            <div className='flex flex-wrap items-center gap-2'>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger
                  aria-label='Filter booking status'
                  className='h-8 w-36 text-xs'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All statuses</SelectItem>
                  <SelectItem value='checked-in'>Checked in</SelectItem>
                  <SelectItem value='confirmed'>Confirmed</SelectItem>
                  <SelectItem value='pending'>Pending</SelectItem>
                </SelectContent>
              </Select>
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search guest or room...'
                aria-label='Filter hotel bookings'
                className='h-8 w-52'
              />
            </div>
          </CardHeader>
          <CardContent className='px-0'>
            {filtered.length === 0 ? (
              <div className='px-6 pb-4'>
                <DataState
                  variant='filtered-empty'
                  title='No matching bookings'
                  description='Reset filters to inspect front-desk reservations.'
                  actionLabel='Reset filters'
                  onAction={() => {
                    setStatusFilter('all')
                    setQuery('')
                  }}
                />
              </div>
            ) : (
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Reservation</TableHead>
                      <TableHead>Guest</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Check-in</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className='text-end'>Total</TableHead>
                      <TableHead className='pe-6 text-end'>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((b) => (
                      <TableRow key={b.id}>
                        <TableCell className='ps-6 font-medium'>
                          {b.id}
                        </TableCell>
                        <TableCell>{b.guest}</TableCell>
                        <TableCell>{b.room}</TableCell>
                        <TableCell className='tabular-nums'>
                          {b.checkIn} ({b.nights}n)
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={b.status}
                            tone={
                              b.status === 'checked-in'
                                ? 'success'
                                : b.status === 'confirmed'
                                  ? 'processing'
                                  : 'warning'
                            }
                          />
                        </TableCell>
                        <TableCell className='text-end font-semibold tabular-nums'>
                          ${b.total}
                        </TableCell>
                        <TableCell className='pe-6 text-end'>
                          <Button
                            type='button'
                            size='sm'
                            variant='outline'
                            disabled={b.status === 'checked-in'}
                            onClick={() => {
                              setBookings((prev) =>
                                prev.map((row) =>
                                  row.id === b.id
                                    ? { ...row, status: 'checked-in' }
                                    : row
                                )
                              )
                              toast.success(`Checked in ${b.guest}.`)
                            }}
                          >
                            Check in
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

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New room reservation (Demo)</DialogTitle>
              <DialogDescription className='sr-only'>
                Add a demo guest booking to the hotel arrival schedule.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='hotel-guest'>Guest name</Label>
                <Input
                  id='hotel-guest'
                  value={guest}
                  onChange={(e) => setGuest(e.target.value)}
                  placeholder='Elena Rostova'
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='hotel-room'>Room assignment</Label>
                <Input
                  id='hotel-room'
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                />
              </div>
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
                  if (!guest.trim()) return
                  setBookings((prev) => [
                    {
                      id: `HTL-${bookingSeq}`,
                      guest: guest.trim(),
                      room,
                      checkIn: '2026-12-16',
                      nights: 2,
                      total: 540,
                      status: 'confirmed',
                    },
                    ...prev,
                  ])
                  setBookingSeq((n) => n + 1)
                  setGuest('')
                  setOpen(false)
                  toast.success('Created hotel reservation (demo).')
                }}
              >
                Confirm booking
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}

export function HotelBookings() {
  const [rooms, setRooms] = useState(HOTEL_ROOM_SLOTS)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [roomSearch, setRoomSearch] = useState('')
  const [selectedSlot, setSelectedSlot] = useState<{
    roomIdx: number
    slotIdx: number
  } | null>(null)
  const [guestLabel, setGuestLabel] = useState('')

  const visibleRooms = useMemo(() => {
    const q = roomSearch.trim().toLowerCase()
    if (!q) return rooms
    return rooms.filter((r) => r.room.toLowerCase().includes(q))
  }, [rooms, roomSearch])

  const handleBookSlot = () => {
    if (!selectedSlot || !guestLabel.trim()) return
    setRooms((prev) =>
      prev.map((row, rIdx) =>
        rIdx === selectedSlot.roomIdx
          ? {
              ...row,
              slots: row.slots.map((s, sIdx) =>
                sIdx === selectedSlot.slotIdx
                  ? `${guestLabel.trim()} (Booked)`
                  : s
              ),
            }
          : row
      )
    )
    setGuestLabel('')
    setSelectedSlot(null)
    toast.success('Updated room timeline slot (demo).')
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Bookings Timeline'
          description='Click any room time slot across Rooms 1–7 to inspect or assign a reservation.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <Input
                value={roomSearch}
                onChange={(e) => setRoomSearch(e.target.value)}
                placeholder='Filter rooms...'
                aria-label='Filter hotel rooms'
                className='h-9 w-44'
              />
              <div className='flex items-center gap-1'>
                <Button
                  type='button'
                  size='icon'
                  variant={view === 'grid' ? 'default' : 'outline'}
                  aria-label='Schedule grid view'
                  onClick={() => setView('grid')}
                >
                  <LayoutGrid className='size-4' aria-hidden='true' />
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant={view === 'list' ? 'default' : 'outline'}
                  aria-label='List view'
                  onClick={() => setView('list')}
                >
                  <List className='size-4' aria-hidden='true' />
                </Button>
              </div>
            </div>
          }
        />

        {visibleRooms.length === 0 ? (
          <DataState
            variant='filtered-empty'
            title='No matching hotel rooms'
            description='Reset room filter to inspect all hourly slots.'
            actionLabel='Reset filter'
            onAction={() => setRoomSearch('')}
          />
        ) : view === 'grid' ? (
          <Card className='min-w-0 shadow-none'>
            <CardContent className='px-0 pt-4'>
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='w-56 ps-6'>Room</TableHead>
                      {SLOT_HOURS.map((hr) => (
                        <TableHead key={hr} className='min-w-36'>
                          {hr}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleRooms.map((row) => {
                      const roomIdx = rooms.findIndex(
                        (r) => r.room === row.room
                      )
                      return (
                        <TableRow key={row.room}>
                          <TableCell className='ps-6 font-medium'>
                            {row.room}
                          </TableCell>
                          {row.slots.map((slot, slotIdx) => {
                            const isFree = slot === 'Available'
                            return (
                              <TableCell key={`${row.room}-${slotIdx}`}>
                                <button
                                  type='button'
                                  onClick={() =>
                                    setSelectedSlot({ roomIdx, slotIdx })
                                  }
                                  className={cn(
                                    'w-full rounded-md border px-2.5 py-2 text-start text-xs font-medium transition-colors',
                                    isFree
                                      ? 'border-dashed text-muted-foreground hover:border-primary hover:text-primary'
                                      : 'border-primary/30 bg-primary/10'
                                  )}
                                >
                                  {slot}
                                </button>
                              </TableCell>
                            )
                          })}
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className='grid gap-3 md:grid-cols-2'>
            {visibleRooms.map((row) => (
              <Card key={row.room} className='shadow-none'>
                <CardHeader className='pb-2'>
                  <CardTitle className='text-sm font-semibold'>
                    {row.room}
                  </CardTitle>
                </CardHeader>
                <CardContent className='grid grid-cols-2 gap-2 text-xs'>
                  {row.slots.map((s, idx) => (
                    <div key={idx} className='rounded-md border p-2'>
                      <span className='text-muted-foreground'>
                        {SLOT_HOURS[idx]}:
                      </span>{' '}
                      <span className='font-medium'>{s}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Dialog
          open={Boolean(selectedSlot)}
          onOpenChange={() => setSelectedSlot(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedSlot
                  ? `${rooms[selectedSlot.roomIdx].room} · ${SLOT_HOURS[selectedSlot.slotIdx]}`
                  : 'Book room slot'}
              </DialogTitle>
              <DialogDescription className='sr-only'>
                Assign a guest or room status to the selected hourly window.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-2'>
              <Label htmlFor='slot-guest-name'>Assign guest / status</Label>
              <Input
                id='slot-guest-name'
                value={guestLabel}
                onChange={(e) => setGuestLabel(e.target.value)}
                placeholder='Enter guest surname...'
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => {
                  if (!selectedSlot) return
                  setRooms((prev) =>
                    prev.map((row, rIdx) =>
                      rIdx === selectedSlot.roomIdx
                        ? {
                            ...row,
                            slots: row.slots.map((s, sIdx) =>
                              sIdx === selectedSlot.slotIdx ? 'Available' : s
                            ),
                          }
                        : row
                    )
                  )
                  setSelectedSlot(null)
                  toast.info('Cleared slot to Available.')
                }}
              >
                Clear slot
              </Button>
              <Button type='button' onClick={handleBookSlot}>
                Save slot
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
