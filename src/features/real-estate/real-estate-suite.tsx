import { useMemo, useRef, useState } from 'react'
import { format } from 'date-fns'
import { Link } from '@tanstack/react-router'
import {
  type ColumnDef,
  type ColumnFiltersState,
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
  ArrowLeft,
  Bath,
  Bed,
  Building2,
  CheckCircle2,
  ChevronRight,
  Download,
  EyeOff,
  Heart,
  Home,
  Images,
  MapPin,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  Ruler,
  Search,
  Share2,
  SlidersHorizontal,
  Star,
  Users,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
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
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { ChartCard } from '@/components/dashboard/chart-card'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  getPropertyGallery,
  getPropertyImage,
  PROPERTY_LISTINGS,
  PROPERTY_VALUATION_HISTORY,
  type PropertyListing,
  REAL_ESTATE_ANALYTICS_PIE,
  REAL_ESTATE_LEADS,
  REAL_ESTATE_PERF_BY_PERIOD,
  REAL_ESTATE_REMINDERS,
} from './real-estate-data'

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
}

const PROPERTY_TYPES: PropertyListing['type'][] = [
  'Villa',
  'Condo',
  'House',
  'Apartment',
  'Office',
  'Commercial',
]

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function PropertyLocationMapSvg({
  properties,
  selectedId,
  onSelect,
}: {
  properties: PropertyListing[]
  selectedId?: string
  onSelect?: (id: string) => void
}) {
  return (
    <div className='rounded-lg border bg-muted/20 p-2'>
      <svg
        viewBox='0 0 600 260'
        role='img'
        aria-label='Interactive property location map'
        className='h-52 w-full'
      >
        <defs>
          <pattern
            id='re-grid'
            width='30'
            height='30'
            patternUnits='userSpaceOnUse'
          >
            <path
              d='M 30 0 L 0 0 0 30'
              fill='none'
              stroke='var(--border)'
              strokeWidth='0.6'
            />
          </pattern>
        </defs>
        <rect width='600' height='260' fill='url(#re-grid)' rx='8' />
        <path
          d='M 30 205 Q 200 135 370 155 T 575 75'
          fill='none'
          stroke='var(--border)'
          strokeWidth='2'
          strokeDasharray='5 4'
        />
        {properties.map((p) => {
          const isSelected = p.id === selectedId
          return (
            <g
              key={p.id}
              onClick={() => onSelect?.(p.id)}
              style={{ cursor: onSelect ? 'pointer' : 'default' }}
            >
              <circle
                cx={p.coords.x}
                cy={p.coords.y}
                r={isSelected ? 10 : 7}
                fill={isSelected ? '#10b981' : 'var(--foreground)'}
                fillOpacity={isSelected ? 0.95 : 0.72}
              />
              <circle cx={p.coords.x} cy={p.coords.y} r={3} fill='#ffffff' />
              <text
                x={p.coords.x + 12}
                y={p.coords.y + 4}
                fontSize='11'
                fontWeight='600'
                fill='var(--foreground)'
              >
                {p.city}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function RealEstateOverview() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 11, 1),
    to: new Date(2026, 11, 15),
  })
  const [perfPeriod, setPerfPeriod] = useState<'W' | 'M' | 'Y'>('M')
  const [salesMonth, setSalesMonth] = useState('Dec, 2026')
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 15))
  const [leadTab, setLeadTab] = useState<'all' | 'assigned' | 'schedule'>('all')
  const [listingSearch, setListingSearch] = useState('')
  const [leads, setLeads] = useState(REAL_ESTATE_LEADS)
  const tourSeqRef = useRef(5)

  const selectedIso = date ? format(date, 'yyyy-MM-dd') : null

  const visibleLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (leadTab !== 'all' && lead.status !== leadTab) return false
      return true
    })
  }, [leads, leadTab])

  const visibleListings = useMemo(() => {
    const q = listingSearch.trim().toLowerCase()
    if (!q) return PROPERTY_LISTINGS.slice(0, 7)
    return PROPERTY_LISTINGS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q)
    )
  }, [listingSearch])

  const featuredProperty = PROPERTY_LISTINGS[0]

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h1 className='text-2xl font-bold tracking-tight'>
            Real Estate Dashboard
          </h1>
          <div className='flex flex-wrap items-center gap-2'>
            <DateRangePicker value={range} onChange={setRange} />
            <Button
              type='button'
              size='sm'
              className='h-9 gap-1.5'
              onClick={() => {
                downloadCsv(
                  'volum-real-estate-listings.csv',
                  ['id', 'title', 'city', 'type', 'price', 'status'],
                  PROPERTY_LISTINGS.map((p) => [
                    p.id,
                    p.title,
                    p.city,
                    p.type,
                    p.price,
                    p.status,
                  ])
                )
                toast.success('Exported real estate listings (CSV).')
              }}
            >
              <Download className='size-4' aria-hidden='true' />
              Export
            </Button>
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Active Leads'
            value='120'
            delta='+12% vs last month'
            deltaTone='positive'
            icon={<Users className='size-4' aria-hidden='true' />}
          />
          <KpiCard
            title='Total Revenue'
            value='$96.7M'
            delta='+12% vs last month'
            deltaTone='positive'
            icon={<Building2 className='size-4' aria-hidden='true' />}
          />
          <KpiCard
            title='Active Listing'
            value={String(PROPERTY_LISTINGS.length)}
            delta='-12% vs last month'
            deltaTone='negative'
            icon={<Home className='size-4' aria-hidden='true' />}
          />
          <KpiCard
            title='Total Closed'
            value='42'
            delta='+12% vs last month'
            deltaTone='positive'
            icon={<CheckCircle2 className='size-4' aria-hidden='true' />}
          />
        </div>

        <div className='grid gap-4 xl:grid-cols-12'>
          <div className='min-w-0 xl:col-span-7'>
            <ChartCard
              title='Performance'
              description='Revenue and listing visits'
              caption='Area chart showing real estate closed revenue across W, M, Y periods'
              action={
                <Tabs
                  value={perfPeriod}
                  onValueChange={(v) => setPerfPeriod(v as 'W' | 'M' | 'Y')}
                >
                  <TabsList className='h-8'>
                    <TabsTrigger value='W' className='px-2.5 text-xs'>
                      W
                    </TabsTrigger>
                    <TabsTrigger value='M' className='px-2.5 text-xs'>
                      M
                    </TabsTrigger>
                    <TabsTrigger value='Y' className='px-2.5 text-xs'>
                      Y
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              }
            >
              <ResponsiveContainer width='100%' height={250}>
                <AreaChart data={REAL_ESTATE_PERF_BY_PERIOD[perfPeriod]}>
                  <defs>
                    <linearGradient id='rePerfRev' x1='0' y1='0' x2='0' y2='1'>
                      <stop
                        offset='5%'
                        stopColor='var(--foreground)'
                        stopOpacity={0.14}
                      />
                      <stop
                        offset='95%'
                        stopColor='var(--foreground)'
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='label'
                    interval={0}
                    stroke='var(--muted-foreground)'
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    padding={{ left: 18, right: 18 }}
                  />
                  <YAxis
                    stroke='var(--muted-foreground)'
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${(Number(v) / 1e6).toFixed(1)}M`}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Area
                    isAnimationActive={false}
                    type='monotone'
                    dataKey='revenue'
                    name='Revenue'
                    stroke='var(--foreground)'
                    fill='url(#rePerfRev)'
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='flex min-w-0 flex-col gap-4 xl:col-span-5'>
            <Card className='min-w-0 shadow-none'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-base font-semibold'>
                  {featuredProperty.title}
                </CardTitle>
                <CardDescription className='text-xs'>
                  {featuredProperty.type} · Recommended to{' '}
                  {featuredProperty.activeLeads} leads
                </CardDescription>
              </CardHeader>
              <CardContent className='grid items-center gap-4 sm:grid-cols-12'>
                <div className='divide-y text-xs sm:col-span-6'>
                  <div className='flex justify-between py-2 first:pt-0'>
                    <span className='text-muted-foreground'>Sold</span>
                    <span className='font-semibold tabular-nums'>175</span>
                  </div>
                  <div className='flex justify-between py-2'>
                    <span className='text-muted-foreground'>Rented</span>
                    <span className='font-semibold tabular-nums'>125</span>
                  </div>
                  <div className='flex justify-between py-2 last:pb-0'>
                    <span className='text-muted-foreground'>Views</span>
                    <span className='font-semibold tabular-nums'>2K+</span>
                  </div>
                </div>
                <Link
                  to='/dashboards/real-estate/detail'
                  search={{ propertyId: featuredProperty.id }}
                  className='overflow-hidden rounded-lg border sm:col-span-6'
                >
                  <img
                    src={getPropertyImage(featuredProperty)}
                    alt={featuredProperty.title}
                    className='h-28 w-full object-cover transition-transform duration-300 hover:scale-105'
                  />
                </Link>
              </CardContent>
            </Card>

            <Card className='min-w-0 shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-base font-semibold'>Deals</CardTitle>
                <span className='text-xs font-medium text-muted-foreground tabular-nums'>
                  24% closed
                </span>
              </CardHeader>
              <CardContent className='space-y-3'>
                <Progress value={24} className='h-1.5' />
                <div className='flex items-center justify-between text-xs'>
                  <div>
                    <div className='inline-flex items-center gap-1.5 text-muted-foreground'>
                      <span
                        className='size-2 rounded-full bg-foreground'
                        aria-hidden='true'
                      />
                      Closed
                    </div>
                    <div className='mt-0.5 text-lg font-bold tabular-nums'>
                      42
                    </div>
                  </div>
                  <div className='text-end'>
                    <div className='inline-flex items-center gap-1.5 text-muted-foreground'>
                      <span
                        className='size-2 rounded-full bg-muted-foreground/40'
                        aria-hidden='true'
                      />
                      In progress
                    </div>
                    <div className='mt-0.5 text-lg font-bold tabular-nums'>
                      132
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-5'>
            <CardHeader className='pb-3'>
              <CardTitle className='text-base font-semibold'>
                Reminders
              </CardTitle>
              <CardDescription className='text-xs'>
                Upcoming this month
              </CardDescription>
            </CardHeader>
            <CardContent className='divide-y'>
              {REAL_ESTATE_REMINDERS.map((item) => (
                <div
                  key={item.id}
                  className='flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0'
                >
                  <div className='flex min-w-0 items-center gap-3'>
                    <div className='flex size-10 shrink-0 flex-col items-center justify-center rounded-md border bg-muted/40 leading-none'>
                      <span className='text-xs font-medium text-muted-foreground'>
                        {item.month}
                      </span>
                      <span className='text-sm font-bold tabular-nums'>
                        {item.day}
                      </span>
                    </div>
                    <div className='min-w-0'>
                      <p className='truncate text-sm font-medium'>
                        {item.title}
                      </p>
                      <p className='truncate text-xs text-muted-foreground'>
                        {item.detail}
                      </p>
                    </div>
                  </div>
                  <div className='flex shrink-0 -space-x-2'>
                    {item.avatars.map((src, i) => (
                      <Avatar
                        key={src}
                        className='size-7 border-2 border-background'
                      >
                        <AvatarImage src={src} alt='' />
                        <AvatarFallback>A{i + 1}</AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Sales Analytics
                </CardTitle>
                <CardDescription className='text-xs'>
                  Revenue by sales channel
                </CardDescription>
              </div>
              <Select value={salesMonth} onValueChange={setSalesMonth}>
                <SelectTrigger
                  aria-label='Sales analytics month'
                  className='h-8 w-28 text-xs'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='Dec, 2026'>Dec, 2026</SelectItem>
                  <SelectItem value='Nov, 2026'>Nov, 2026</SelectItem>
                  <SelectItem value='Oct, 2026'>Oct, 2026</SelectItem>
                </SelectContent>
              </Select>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='relative mx-auto h-40 w-full max-w-52'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={REAL_ESTATE_ANALYTICS_PIE}
                      dataKey='value'
                      nameKey='name'
                      innerRadius={48}
                      outerRadius={68}
                      paddingAngle={3}
                      isAnimationActive={false}
                    >
                      {REAL_ESTATE_ANALYTICS_PIE.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
                <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center'>
                  <span className='text-xs text-muted-foreground'>Total</span>
                  <span className='text-base font-bold tabular-nums'>
                    $14,137
                  </span>
                </div>
              </div>
              <div className='grid grid-cols-2 gap-3 border-t pt-3 text-xs'>
                {REAL_ESTATE_ANALYTICS_PIE.map((seg, idx) => (
                  <div key={seg.name} className='space-y-0.5'>
                    <div className='flex items-center gap-1.5 text-muted-foreground'>
                      <span
                        className={cn(
                          'size-2 rounded-full',
                          [
                            'bg-emerald-500',
                            'bg-sky-500',
                            'bg-amber-500',
                            'bg-violet-500',
                          ][idx]
                        )}
                        aria-hidden='true'
                      />
                      <span className='truncate'>{seg.name}</span>
                    </div>
                    <div className='font-semibold tabular-nums'>
                      ${seg.value.toLocaleString('en-US')}{' '}
                      <span className='font-normal text-muted-foreground'>
                        {seg.pct}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-3'>
            <CardHeader className='pb-3'>
              <CardTitle className='text-base font-semibold'>
                Property Overview
              </CardTitle>
              <CardDescription className='text-xs'>
                Listed vs sold portfolio ratio
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <div className='text-2xl font-bold tabular-nums'>
                  1,232{' '}
                  <span className='text-xs font-normal text-muted-foreground'>
                    Total Property
                  </span>
                </div>
                <div
                  className='mt-3 flex h-7 gap-1'
                  aria-label='65 percent listed inventory bar'
                >
                  {Array.from({ length: 20 }).map((_, idx) => (
                    <span
                      key={idx}
                      className={cn(
                        'flex-1 rounded-xs',
                        idx < 13 ? 'bg-emerald-500' : 'bg-muted'
                      )}
                    />
                  ))}
                </div>
              </div>
              <div className='space-y-2.5 text-xs'>
                <div className='flex items-center justify-between rounded-lg border px-3 py-2.5'>
                  <span className='inline-flex items-center gap-2 font-medium'>
                    <span
                      className='size-2 rounded-full bg-emerald-500'
                      aria-hidden='true'
                    />
                    Listed Property
                  </span>
                  <span className='font-semibold tabular-nums'>
                    823{' '}
                    <Badge
                      variant='secondary'
                      className='ms-1.5 text-xs tabular-nums'
                    >
                      65%
                    </Badge>
                  </span>
                </div>
                <div className='flex items-center justify-between rounded-lg border px-3 py-2.5'>
                  <span className='inline-flex items-center gap-2 font-medium'>
                    <span
                      className='size-2 rounded-full bg-muted-foreground/40'
                      aria-hidden='true'
                    />
                    Property Sold
                  </span>
                  <span className='font-semibold tabular-nums'>
                    409{' '}
                    <Badge
                      variant='secondary'
                      className='ms-1.5 text-xs tabular-nums'
                    >
                      35%
                    </Badge>
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 xl:grid-cols-12'>
          <Card className='min-w-0 overflow-hidden py-0 shadow-none xl:col-span-8'>
            <div className='flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between'>
              <div>
                <h2 className='text-base font-semibold'>Active Listings</h2>
                <p className='text-xs text-muted-foreground'>
                  {visibleListings.length} properties on the market
                </p>
              </div>
              <div className='flex flex-wrap items-center gap-2'>
                <div className='relative w-48 sm:w-56'>
                  <Search
                    className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <Input
                    value={listingSearch}
                    onChange={(e) => setListingSearch(e.target.value)}
                    placeholder='Search listings...'
                    aria-label='Filter active properties'
                    className='h-9 ps-8 text-sm'
                  />
                </div>
                <Button
                  asChild
                  size='sm'
                  variant='outline'
                  className='h-9 gap-1 text-xs'
                >
                  <Link to='/dashboards/real-estate/list'>
                    View all listings
                    <ChevronRight className='size-3.5' aria-hidden='true' />
                  </Link>
                </Button>
              </div>
            </div>

            {visibleListings.length === 0 ? (
              <div className='border-t p-6'>
                <DataState
                  variant='filtered-empty'
                  title='No matching properties'
                  description='Clear search query to inspect active listings.'
                  actionLabel='Reset search'
                  onAction={() => setListingSearch('')}
                />
              </div>
            ) : (
              <div className='overflow-x-auto border-t'>
                <Table>
                  <TableHeader className='bg-muted/30'>
                    <TableRow>
                      <TableHead className='ps-5'>Property</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Views</TableHead>
                      <TableHead className='pe-5 text-end'>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleListings.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className='ps-5'>
                          <div className='flex items-center gap-3'>
                            <img
                              src={getPropertyImage(p)}
                              alt={p.title}
                              className='h-9 w-12 shrink-0 rounded-md border object-cover'
                            />
                            <div className='min-w-0'>
                              <Link
                                to='/dashboards/real-estate/detail'
                                search={{ propertyId: p.id }}
                                className='block truncate text-sm font-medium hover:underline'
                              >
                                {p.title}
                              </Link>
                              <div className='text-xs text-muted-foreground'>
                                {p.city}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className='text-muted-foreground'>
                          {p.type}
                        </TableCell>
                        <TableCell className='font-semibold tabular-nums'>
                          ${p.price.toLocaleString('en-US')}
                        </TableCell>
                        <TableCell className='text-muted-foreground tabular-nums'>
                          {p.views}
                        </TableCell>
                        <TableCell className='pe-5 text-end'>
                          <StatusBadge
                            label={p.status}
                            tone={p.status === 'active' ? 'success' : 'warning'}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>

          <Card className='min-w-0 shadow-none xl:col-span-4'>
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between gap-2'>
                <div>
                  <CardTitle className='text-base font-semibold'>
                    Leads &amp; Schedule
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Recent inquiries to follow up
                  </CardDescription>
                </div>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='h-8 gap-1 text-xs'
                  onClick={() => {
                    const dateIso = selectedIso ?? '2026-12-15'
                    const nextId = `lead-${tourSeqRef.current}`
                    tourSeqRef.current += 1
                    setLeads((prev) => [
                      {
                        id: nextId,
                        name: 'VIP Buyer Tour',
                        city: 'Austin',
                        avatar: '/images/avatars/avatar-5.jpg',
                        property: 'Austin Hillside Modern',
                        propertyId: 'prop-4',
                        status: 'schedule',
                        date: dateIso,
                        time: '04:00 PM',
                        budget: '$1.3M',
                      },
                      ...prev,
                    ])
                    toast.success(`Scheduled property tour for ${dateIso}.`)
                  }}
                >
                  <Plus className='size-3.5' aria-hidden='true' />
                  Tour
                </Button>
              </div>
              <Tabs
                value={leadTab}
                onValueChange={(v) =>
                  setLeadTab(v as 'all' | 'assigned' | 'schedule')
                }
                className='pt-2'
              >
                <TabsList className='grid h-8 w-full grid-cols-3'>
                  <TabsTrigger value='all' className='text-xs'>
                    All
                  </TabsTrigger>
                  <TabsTrigger value='assigned' className='text-xs'>
                    Assigned
                  </TabsTrigger>
                  <TabsTrigger value='schedule' className='text-xs'>
                    My Schedule
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent className='space-y-3'>
              <Calendar
                mode='single'
                selected={date}
                onSelect={setDate}
                className='mx-auto w-fit rounded-md border p-2'
              />
              <div className='divide-y'>
                {visibleLeads.slice(0, 4).map((lead) => (
                  <div
                    key={lead.id}
                    className='flex items-center justify-between gap-2 py-2.5 text-xs first:pt-0 last:pb-0'
                  >
                    <div className='flex min-w-0 items-center gap-2.5'>
                      <Avatar className='size-8 shrink-0 border'>
                        <AvatarImage src={lead.avatar} alt='' />
                        <AvatarFallback>
                          {getInitials(lead.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className='min-w-0'>
                        <div className='truncate font-medium'>{lead.name}</div>
                        <div className='truncate text-muted-foreground'>
                          {lead.property}
                        </div>
                      </div>
                    </div>
                    <Button
                      type='button'
                      size='icon'
                      variant='outline'
                      className='size-8 shrink-0'
                      aria-label={`Dial ${lead.name}`}
                      onClick={() =>
                        toast.info(`Dialing buyer lead: ${lead.name}`)
                      }
                    >
                      <Phone className='size-3.5' aria-hidden='true' />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}

export function RealEstateList() {
  const [listings, setListings] = useState<PropertyListing[]>(PROPERTY_LISTINGS)
  const [query, setQuery] = useState('')
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})
  const [typeFilter, setTypeFilter] = useState('all')

  const [addOpen, setAddOpen] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newCity, setNewCity] = useState('Jakarta')
  const [newPrice, setNewPrice] = useState('1150000')
  const [newType, setNewType] = useState<PropertyListing['type']>('Villa')
  const [newBeds, setNewBeds] = useState('4')
  const [newSqft, setNewSqft] = useState('2800')
  const [formError, setFormError] = useState('')
  const addTriggerRef = useRef<HTMLButtonElement | null>(null)
  const propSeqRef = useRef(20)

  const filtered = useMemo(
    () =>
      listings.filter(
        (p) =>
          (typeFilter === 'all' || p.type === typeFilter) &&
          (p.title.toLowerCase().includes(query.toLowerCase()) ||
            p.city.toLowerCase().includes(query.toLowerCase()) ||
            p.id.toLowerCase().includes(query.toLowerCase()))
      ),
    [listings, typeFilter, query]
  )

  const columns = useMemo<ColumnDef<PropertyListing>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            aria-label='Select all listings'
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(Boolean(v))}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${row.original.title}`}
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'title',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Property name' />
        ),
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <img
              src={getPropertyImage(row.original)}
              alt={row.original.title}
              className='h-10 w-16 shrink-0 rounded-md border object-cover'
            />
            <div className='min-w-0'>
              <Link
                to='/dashboards/real-estate/detail'
                search={{ propertyId: row.original.id }}
                className='block truncate font-medium hover:underline'
              >
                {row.original.title}
              </Link>
              <div className='text-xs text-muted-foreground tabular-nums'>
                {row.original.id.toUpperCase()} · {row.original.city}
              </div>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.status === 'active' ? 'For sale' : 'Pending'}
            tone={row.original.status === 'active' ? 'processing' : 'warning'}
          />
        ),
      },
      {
        accessorKey: 'price',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Price' />
        ),
        cell: ({ row }) => (
          <span className='font-semibold tabular-nums'>
            ${row.original.price.toLocaleString('en-US')}
          </span>
        ),
      },
      {
        accessorKey: 'sqft',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Sqft' />
        ),
        cell: ({ row }) => (
          <span className='tabular-nums'>
            {row.original.sqft.toLocaleString('en-US')}
          </span>
        ),
      },
      {
        accessorKey: 'complaintsPct',
        header: 'Complaints',
        cell: ({ row }) => (
          <div className='flex min-w-28 items-center gap-2'>
            <Progress
              value={row.original.complaintsPct}
              className='h-1.5 w-16'
            />
            <span className='text-xs text-muted-foreground tabular-nums'>
              {row.original.complaintsPct}%
            </span>
          </div>
        ),
      },
      {
        id: 'actions',
        header: 'Action',
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type='button'
                size='icon'
                variant='ghost'
                className='size-8'
                aria-label={`More actions for ${row.original.title}`}
              >
                <MoreHorizontal className='size-4' aria-hidden='true' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem asChild>
                <Link
                  to='/dashboards/real-estate/detail'
                  search={{ propertyId: row.original.id }}
                >
                  Inspect detail
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setListings((prev) =>
                    prev.map((item) =>
                      item.id === row.original.id
                        ? {
                            ...item,
                            status:
                              item.status === 'active' ? 'pending' : 'active',
                          }
                        : item
                    )
                  )
                  toast.success(`Updated status for ${row.original.title}.`)
                }}
              >
                Toggle listing status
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
    data: filtered,
    columns,
    state: { columnFilters, sorting, rowSelection },
    onColumnFiltersChange: setColumnFilters,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 6 } },
  })

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h1 className='text-2xl font-bold tracking-tight'>Properties</h1>
          <Button
            ref={addTriggerRef}
            type='button'
            size='sm'
            className='h-9 gap-1.5'
            onClick={() => {
              setFormError('')
              setAddOpen(true)
            }}
          >
            <Plus className='size-4' aria-hidden='true' />
            Add property
          </Button>
        </div>

        <Card className='min-w-0 overflow-hidden py-0 shadow-none'>
          <div className='flex flex-wrap items-center justify-between gap-2 p-5'>
            <div className='flex flex-wrap items-center gap-2'>
              <div className='relative w-56 sm:w-64'>
                <Search
                  className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                  aria-hidden='true'
                />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search ID, property...'
                  aria-label='Search property listings'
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
                <PopoverContent align='start' className='w-60 space-y-2.5'>
                  <div className='text-xs font-medium text-muted-foreground'>
                    Property type
                  </div>
                  <div className='flex flex-wrap gap-1.5'>
                    <Button
                      type='button'
                      size='sm'
                      variant={typeFilter === 'all' ? 'default' : 'outline'}
                      className='h-8 px-2.5 text-xs'
                      onClick={() => setTypeFilter('all')}
                    >
                      All
                    </Button>
                    {PROPERTY_TYPES.map((t) => (
                      <Button
                        key={t}
                        type='button'
                        size='sm'
                        variant={typeFilter === t ? 'default' : 'outline'}
                        className='h-8 px-2.5 text-xs'
                        onClick={() => setTypeFilter(t)}
                      >
                        {t}
                      </Button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <Button asChild variant='outline' size='sm' className='h-9 text-xs'>
              <Link to='/dashboards/real-estate/filter'>Filter explorer</Link>
            </Button>
          </div>

          {filtered.length === 0 ? (
            <div className='border-t p-6'>
              <DataState
                variant='filtered-empty'
                title='No matching property listings'
                description='Reset filters to browse residential and commercial listings.'
                actionLabel='Reset filters'
                onAction={() => {
                  setTypeFilter('all')
                  setColumnFilters([])
                  setQuery('')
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
                            'px-2.5',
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
                            'px-2.5',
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

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent
            onCloseAutoFocus={(e) => {
              e.preventDefault()
              addTriggerRef.current?.focus()
            }}
          >
            <DialogHeader>
              <DialogTitle>Add property listing</DialogTitle>
              <DialogDescription>
                Register a local portfolio listing in the table directory.
              </DialogDescription>
            </DialogHeader>
            <form
              className='space-y-4'
              onSubmit={(e) => {
                e.preventDefault()
                if (!newTitle.trim()) {
                  setFormError('Property title is required.')
                  return
                }
                const nextId = `prop-${propSeqRef.current}`
                propSeqRef.current += 1
                const priceNum = Number(newPrice) || 950000
                const sqftNum = Number(newSqft) || 2200
                const newProp: PropertyListing = {
                  id: nextId,
                  title: newTitle.trim(),
                  city: newCity,
                  type: newType,
                  price: priceNum,
                  beds: Math.max(1, Number(newBeds) || 3),
                  baths: 2,
                  sqft: sqftNum,
                  rating: 4.8,
                  views: 42,
                  activeLeads: 4,
                  complaintsPct: 0,
                  amenities: ['Pool', 'Smart Lock'],
                  status: 'active',
                  agent: 'Nadia Kusuma',
                  agentTitle: 'Senior Luxury Broker',
                  agentLicense: '#019482',
                  agentAvatar: '/images/avatars/avatar-8.jpg',
                  yearBuilt: 2025,
                  estRent: Math.round(priceNum * 0.004),
                  zestimate: Math.round(priceNum * 1.03),
                  salesRange: [
                    Math.round(priceNum * 0.95),
                    Math.round(priceNum * 1.06),
                  ],
                  image: getPropertyImage({ type: newType, image: '' }),
                  description: `Newly onboarded ${newType.toLowerCase()} listing located in ${newCity}.`,
                  highlights: ['Verified title docs', 'Smart climate system'],
                  coords: { x: 290, y: 140 },
                  history: [
                    {
                      year: '2026',
                      date: '2026-12-15',
                      event: 'Listed for Sale',
                      price: priceNum,
                    },
                  ],
                }
                setListings((prev) => [newProp, ...prev])
                setNewTitle('')
                setAddOpen(false)
                toast.success(`Added "${newProp.title}" (demo).`)
              }}
            >
              <div className='space-y-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='add-re-title'>Property title</Label>
                  <Input
                    id='add-re-title'
                    value={newTitle}
                    onChange={(e) => {
                      setNewTitle(e.target.value)
                      setFormError('')
                    }}
                    placeholder='Kemang Sky Pavilion'
                  />
                </div>
                <div className='grid grid-cols-2 gap-3'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='add-re-city'>City</Label>
                    <Input
                      id='add-re-city'
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                    />
                  </div>
                  <div className='space-y-1.5'>
                    <Label htmlFor='add-re-type'>Type</Label>
                    <Select
                      value={newType}
                      onValueChange={(v) =>
                        setNewType(v as PropertyListing['type'])
                      }
                    >
                      <SelectTrigger id='add-re-type'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PROPERTY_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className='grid grid-cols-3 gap-3'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='add-re-price'>Price (USD)</Label>
                    <Input
                      id='add-re-price'
                      type='number'
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                    />
                  </div>
                  <div className='space-y-1.5'>
                    <Label htmlFor='add-re-beds'>Beds</Label>
                    <Input
                      id='add-re-beds'
                      type='number'
                      value={newBeds}
                      onChange={(e) => setNewBeds(e.target.value)}
                    />
                  </div>
                  <div className='space-y-1.5'>
                    <Label htmlFor='add-re-sqft'>Sqft</Label>
                    <Input
                      id='add-re-sqft'
                      type='number'
                      value={newSqft}
                      onChange={(e) => setNewSqft(e.target.value)}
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
                  onClick={() => setAddOpen(false)}
                >
                  Cancel
                </Button>
                <Button type='submit'>Create listing</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}

function RealEstateDetailContent({
  initialProperty,
}: {
  initialProperty: PropertyListing
}) {
  const [property, setProperty] = useState(initialProperty)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [prequalOpen, setPrequalOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [favorited, setFavorited] = useState(false)
  const [expandedDesc, setExpandedDesc] = useState(false)
  const [historyYear, setHistoryYear] = useState('all')
  const [senderContact, setSenderContact] = useState('')
  const [msg, setMsg] = useState('')
  const [inquiryError, setInquiryError] = useState('')
  const [editTitle, setEditTitle] = useState(initialProperty.title)
  const [editPrice, setEditPrice] = useState(String(initialProperty.price))
  const [downPaymentPct, setDownPaymentPct] = useState(20)

  const gallery = useMemo(() => getPropertyGallery(property), [property])

  const filteredHistory = useMemo(
    () =>
      historyYear === 'all'
        ? property.history
        : property.history.filter((h) => h.year === historyYear),
    [property.history, historyYear]
  )

  const principal = property.price * (1 - downPaymentPct / 100)
  const monthlyRate = 0.062 / 12
  const monthlyEst = Math.round(
    (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -360))
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex items-center gap-3'>
            <Button
              asChild
              size='icon'
              variant='outline'
              className='size-9'
              aria-label='Back to properties'
            >
              <Link to='/dashboards/real-estate/list'>
                <ArrowLeft className='size-4' aria-hidden='true' />
              </Link>
            </Button>
            <div className='min-w-0'>
              <div className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                <span>
                  {property.status === 'active' ? 'For Sale' : 'Escrow'}
                </span>
                <span>&rsaquo;</span>
                <span>{property.city}</span>
              </div>
              <h1 className='truncate text-2xl font-bold tracking-tight'>
                {property.title}
              </h1>
            </div>
          </div>

          <div className='flex flex-wrap items-center gap-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='h-9 gap-1.5'
              onClick={() => setEditOpen(true)}
            >
              <Pencil className='size-3.5' aria-hidden='true' />
              Edit
            </Button>
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='h-9 gap-1.5'
              onClick={async () => {
                try {
                  await navigator.clipboard?.writeText(window.location.href)
                  toast.success('Copied property share link to clipboard.')
                } catch {
                  toast.success(`Prepared share link for ${property.title}.`)
                }
              }}
            >
              <Share2 className='size-3.5' aria-hidden='true' />
              Share
            </Button>
            <Button
              type='button'
              variant={hidden ? 'secondary' : 'outline'}
              size='sm'
              className='h-9 gap-1.5'
              onClick={() => {
                setHidden((prev) => !prev)
                toast.info(
                  hidden
                    ? 'Restored listing visibility.'
                    : 'Hidden listing from public explorer (demo).'
                )
              }}
            >
              <EyeOff className='size-3.5' aria-hidden='true' />
              {hidden ? 'Unhide' : 'Hide'}
            </Button>
            <Button
              type='button'
              size='icon'
              variant={favorited ? 'default' : 'outline'}
              className='size-9'
              aria-label='Save property'
              onClick={() => setFavorited((v) => !v)}
            >
              <Heart className='size-4' aria-hidden='true' />
            </Button>
          </div>
        </div>

        <div className='grid gap-3 lg:grid-cols-12'>
          <div className='overflow-hidden rounded-xl border bg-muted lg:col-span-8'>
            <img
              src={gallery[0]}
              alt={property.title}
              className='h-72 w-full object-cover sm:h-[380px]'
            />
          </div>
          <div className='grid grid-cols-2 grid-rows-2 gap-3 lg:col-span-4 lg:h-[380px]'>
            {gallery.slice(1, 5).map((src, idx) => (
              <div
                key={`${src}-${idx}`}
                className='relative overflow-hidden rounded-xl border bg-muted'
              >
                <img
                  src={src}
                  alt={`${property.title} view ${idx + 2}`}
                  className='h-36 w-full object-cover lg:h-full'
                />
                {idx === 3 && (
                  <Button
                    type='button'
                    size='sm'
                    variant='secondary'
                    className='absolute end-2.5 bottom-2.5 h-8 gap-1.5 text-xs'
                    onClick={() => setGalleryOpen(true)}
                  >
                    <Images className='size-3.5' aria-hidden='true' />5 photos
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className='grid gap-5 lg:grid-cols-12'>
          <div className='min-w-0 space-y-4 lg:col-span-8'>
            <Card className='shadow-none'>
              <CardContent className='space-y-5 pt-6'>
                <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-start'>
                  <div className='space-y-2'>
                    <StatusBadge
                      label={
                        property.status === 'active'
                          ? `${property.type} for sale`
                          : 'Offer pending'
                      }
                      tone={
                        property.status === 'active' ? 'processing' : 'warning'
                      }
                    />
                    <div className='text-3xl font-bold tracking-tight tabular-nums'>
                      ${property.price.toLocaleString('en-US')}
                    </div>
                    <p className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                      <MapPin className='size-3.5' aria-hidden='true' />
                      {property.title} · {property.city}
                      {hidden ? ' · Hidden from public' : ''}
                    </p>
                    <div className='flex flex-wrap items-center gap-2 pt-1'>
                      <span className='text-xs font-medium tabular-nums'>
                        Est. ${monthlyEst.toLocaleString('en-US')}/mo
                      </span>
                      <Button
                        type='button'
                        size='sm'
                        variant='outline'
                        className='h-8 text-xs'
                        onClick={() => setPrequalOpen(true)}
                      >
                        Get pre-qualified
                      </Button>
                    </div>
                  </div>

                  <div className='grid grid-cols-3 divide-x rounded-xl border bg-muted/20 text-center'>
                    <div className='px-4 py-3'>
                      <div className='text-base font-bold tabular-nums'>
                        {property.beds}
                      </div>
                      <div className='mt-0.5 flex items-center justify-center gap-1 text-xs text-muted-foreground'>
                        <Bed className='size-3.5' aria-hidden='true' />
                        beds
                      </div>
                    </div>
                    <div className='px-4 py-3'>
                      <div className='text-base font-bold tabular-nums'>
                        {property.baths}
                      </div>
                      <div className='mt-0.5 flex items-center justify-center gap-1 text-xs text-muted-foreground'>
                        <Bath className='size-3.5' aria-hidden='true' />
                        baths
                      </div>
                    </div>
                    <div className='px-4 py-3'>
                      <div className='text-base font-bold tabular-nums'>
                        {property.sqft.toLocaleString('en-US')}
                      </div>
                      <div className='mt-0.5 flex items-center justify-center gap-1 text-xs text-muted-foreground'>
                        <Ruler className='size-3.5' aria-hidden='true' />
                        Sqft
                      </div>
                    </div>
                  </div>
                </div>

                <div className='grid gap-4 border-t pt-4 text-xs sm:grid-cols-3'>
                  <div>
                    <div className='text-muted-foreground'>Property type</div>
                    <div className='mt-0.5 font-semibold'>{property.type}</div>
                  </div>
                  <div>
                    <div className='text-muted-foreground'>Price per sqft</div>
                    <div className='mt-0.5 font-semibold tabular-nums'>
                      ${Math.round(property.price / property.sqft)}
                    </div>
                  </div>
                  <div>
                    <div className='text-muted-foreground'>Year built</div>
                    <div className='mt-0.5 font-semibold tabular-nums'>
                      {property.yearBuilt}
                    </div>
                  </div>
                  <div>
                    <div className='text-muted-foreground'>Listing agent</div>
                    <div className='mt-0.5 font-semibold'>{property.agent}</div>
                  </div>
                  <div>
                    <div className='text-muted-foreground'>License</div>
                    <div className='mt-0.5 font-semibold tabular-nums'>
                      {property.agentLicense}
                    </div>
                  </div>
                  <div>
                    <div className='text-muted-foreground'>Est. rent</div>
                    <div className='mt-0.5 font-semibold tabular-nums'>
                      ${property.estRent.toLocaleString('en-US')}/mo
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className='grid gap-4 md:grid-cols-12'>
              <Card className='shadow-none md:col-span-5'>
                <CardHeader>
                  <CardTitle className='text-base font-semibold'>
                    What&apos;s special
                  </CardTitle>
                </CardHeader>
                <CardContent className='flex flex-wrap gap-2'>
                  {property.amenities.map((amenity) => (
                    <Badge
                      key={amenity}
                      variant='secondary'
                      className='rounded-md px-2.5 py-1 text-xs font-medium'
                    >
                      {amenity}
                    </Badge>
                  ))}
                  {property.highlights.map((h) => (
                    <Badge
                      key={h}
                      variant='outline'
                      className='rounded-md px-2.5 py-1 text-xs font-normal'
                    >
                      {h}
                    </Badge>
                  ))}
                </CardContent>
              </Card>

              <Card className='shadow-none md:col-span-7'>
                <CardHeader>
                  <CardTitle className='text-base font-semibold'>
                    Description
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-3 text-sm text-muted-foreground'>
                  <p>{property.description}</p>
                  {expandedDesc && (
                    <ul className='list-disc space-y-1 ps-5 text-xs'>
                      {property.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  )}
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    className='h-8 text-xs'
                    onClick={() => setExpandedDesc((v) => !v)}
                  >
                    {expandedDesc ? 'Show less' : 'Read more'}
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div className='space-y-3'>
              <h2 className='text-base font-semibold'>
                Estimated market value
              </h2>
              <div className='grid gap-3 sm:grid-cols-3'>
                <Card className='shadow-none'>
                  <CardContent className='pt-5'>
                    <div className='text-xs text-muted-foreground'>
                      Zestimate
                    </div>
                    <div className='mt-1 text-xl font-bold tabular-nums'>
                      ${property.zestimate.toLocaleString('en-US')}
                    </div>
                  </CardContent>
                </Card>
                <Card className='shadow-none'>
                  <CardContent className='pt-5'>
                    <div className='text-xs text-muted-foreground'>
                      Sales range
                    </div>
                    <div className='mt-1 text-xl font-bold tabular-nums'>
                      ${(property.salesRange[0] / 1e6).toFixed(2)}M–$
                      {(property.salesRange[1] / 1e6).toFixed(2)}M
                    </div>
                  </CardContent>
                </Card>
                <Card className='shadow-none'>
                  <CardContent className='pt-5'>
                    <div className='text-xs text-muted-foreground'>Rent</div>
                    <div className='mt-1 text-xl font-bold tabular-nums'>
                      ${property.estRent.toLocaleString('en-US')}/mo
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Card className='overflow-hidden py-0 shadow-none'>
              <div className='flex flex-wrap items-center justify-between gap-2 p-5'>
                <h2 className='text-base font-semibold'>History</h2>
                <Select value={historyYear} onValueChange={setHistoryYear}>
                  <SelectTrigger
                    aria-label='Filter history year'
                    className='h-8 w-28 text-xs'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All years</SelectItem>
                    <SelectItem value='2026'>2026</SelectItem>
                    <SelectItem value='2025'>2025</SelectItem>
                    <SelectItem value='2024'>2024</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='px-5 pb-4'>
                <ResponsiveContainer width='100%' height={180}>
                  <AreaChart data={PROPERTY_VALUATION_HISTORY}>
                    <XAxis
                      dataKey='year'
                      interval={0}
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      padding={{ left: 18, right: 18 }}
                    />
                    <YAxis
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `$${(Number(v) / 1e6).toFixed(1)}M`}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Area
                      isAnimationActive={false}
                      type='monotone'
                      dataKey='estimate'
                      stroke='var(--foreground)'
                      fill='var(--foreground)'
                      fillOpacity={0.12}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className='border-t'>
                <Table>
                  <TableHeader className='bg-muted/30'>
                    <TableRow>
                      <TableHead className='ps-5'>Date</TableHead>
                      <TableHead>Event</TableHead>
                      <TableHead className='pe-5 text-end'>Valuation</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredHistory.map((h) => (
                      <TableRow key={`${h.date}-${h.event}`}>
                        <TableCell className='ps-5 tabular-nums'>
                          {h.date}
                        </TableCell>
                        <TableCell className='text-sm'>{h.event}</TableCell>
                        <TableCell className='pe-5 text-end font-semibold tabular-nums'>
                          ${h.price.toLocaleString('en-US')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>

          <div className='min-w-0 space-y-4 lg:col-span-4'>
            <Card className='shadow-none lg:sticky lg:top-4'>
              <CardHeader className='pb-3'>
                <CardDescription className='text-xs'>
                  Listing agent
                </CardDescription>
                <div className='flex items-center gap-3 pt-1'>
                  <Avatar className='size-10 border'>
                    <AvatarImage src={property.agentAvatar} alt='' />
                    <AvatarFallback>
                      {getInitials(property.agent)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className='text-base font-semibold'>
                      {property.agent}
                    </CardTitle>
                    <p className='text-xs text-muted-foreground'>
                      {property.agentTitle} · {property.agentLicense}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className='space-y-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='re-agent-contact' className='text-xs'>
                    Your name or email
                  </Label>
                  <Input
                    id='re-agent-contact'
                    value={senderContact}
                    onChange={(e) => {
                      setSenderContact(e.target.value)
                      setInquiryError('')
                    }}
                    placeholder='alex@buyer.com'
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='re-agent-msg' className='text-xs'>
                    Message
                  </Label>
                  <Textarea
                    id='re-agent-msg'
                    value={msg}
                    onChange={(e) => {
                      setMsg(e.target.value)
                      setInquiryError('')
                    }}
                    placeholder='Request private showing times...'
                    aria-label='Message listing agent'
                    className='min-h-24'
                  />
                </div>
                {inquiryError && (
                  <p className='text-xs font-medium text-destructive'>
                    {inquiryError}
                  </p>
                )}
                <Button
                  type='button'
                  className='h-9 w-full'
                  onClick={() => {
                    if (!senderContact.trim() || !msg.trim()) {
                      setInquiryError(
                        'Enter your contact info and message before sending.'
                      )
                      return
                    }
                    setSenderContact('')
                    setMsg('')
                    setInquiryError('')
                    toast.success(
                      `Inquiry delivered to ${property.agent} (demo).`
                    )
                  }}
                >
                  Send Message
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <Dialog open={galleryOpen} onOpenChange={setGalleryOpen}>
          <DialogContent className='sm:max-w-2xl'>
            <DialogHeader>
              <DialogTitle>Gallery · {property.title}</DialogTitle>
              <DialogDescription>
                5 architectural photography frames ({property.city})
              </DialogDescription>
            </DialogHeader>
            <div className='grid gap-2.5 sm:grid-cols-2'>
              {gallery.map((src, i) => (
                <img
                  key={`${src}-modal-${i}`}
                  src={src}
                  alt={`${property.title} photo ${i + 1}`}
                  className='h-44 w-full rounded-md border object-cover'
                />
              ))}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className='sm:max-w-sm'>
            <DialogHeader>
              <DialogTitle>Edit listing summary</DialogTitle>
              <DialogDescription>
                Adjust title or asking price for this property preview.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='edit-re-title'>Property title</Label>
                <Input
                  id='edit-re-title'
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='edit-re-price'>Asking price (USD)</Label>
                <Input
                  id='edit-re-price'
                  type='number'
                  min={1000}
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setEditOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type='button'
                onClick={() => {
                  const p = Number(editPrice)
                  if (!editTitle.trim() || !Number.isFinite(p) || p <= 0) return
                  setProperty((prev) => ({
                    ...prev,
                    title: editTitle.trim(),
                    price: p,
                  }))
                  setEditOpen(false)
                  toast.success('Updated property details (demo).')
                }}
              >
                Save changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={prequalOpen} onOpenChange={setPrequalOpen}>
          <DialogContent className='sm:max-w-sm'>
            <DialogHeader>
              <DialogTitle>Pre-Qualification Estimator</DialogTitle>
              <DialogDescription>
                Adjust your down payment ratio for {property.title}.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-4'>
              <div className='space-y-1.5'>
                <div className='flex justify-between text-xs'>
                  <Label>Down payment</Label>
                  <span className='font-semibold tabular-nums'>
                    {downPaymentPct}% ($
                    {Math.round(
                      property.price * (downPaymentPct / 100)
                    ).toLocaleString('en-US')}
                    )
                  </span>
                </div>
                <Slider
                  min={10}
                  max={50}
                  step={5}
                  value={downPaymentPct}
                  onValueChange={setDownPaymentPct}
                />
              </div>
              <div className='rounded-md border bg-muted/20 p-3 text-xs'>
                Estimated Principal &amp; Interest:{' '}
                <span className='font-bold tabular-nums'>
                  ${monthlyEst.toLocaleString('en-US')}/mo
                </span>
              </div>
            </div>
            <DialogFooter>
              <Button
                type='button'
                onClick={() => {
                  setPrequalOpen(false)
                  toast.success('Pre-qualification summary locked (demo).')
                }}
              >
                Confirm estimate
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}

export function RealEstateDetail({ propertyId }: { propertyId?: string }) {
  const property =
    PROPERTY_LISTINGS.find((p) => p.id === propertyId) ?? PROPERTY_LISTINGS[0]
  return (
    <RealEstateDetailContent key={property.id} initialProperty={property} />
  )
}

export function RealEstateFilter() {
  const [city, setCity] = useState('all')
  const [maxPrice, setMaxPrice] = useState(2500000)
  const [minBeds, setMinBeds] = useState(1)
  const [sortBy, setSortBy] = useState<
    'recommended' | 'price-asc' | 'price-desc' | 'sqft-desc'
  >('recommended')
  const [showMap, setShowMap] = useState(false)
  const [selectedMapId, setSelectedMapId] = useState<string>(
    PROPERTY_LISTINGS[0].id
  )
  const [types, setTypes] = useState<string[]>([])
  const [amenities, setAmenities] = useState<string[]>([])
  const [favorites, setFavorites] = useState<Set<string>>(new Set())

  const filtered = useMemo(() => {
    const matches = PROPERTY_LISTINGS.filter((p) => {
      const matchCity = city === 'all' || p.city === city
      const matchPrice = p.price <= maxPrice
      const matchBeds = p.beds >= minBeds
      const matchType = types.length === 0 || types.includes(p.type)
      const matchAmenities =
        amenities.length === 0 ||
        amenities.every((a) => p.amenities.includes(a))
      return matchCity && matchPrice && matchBeds && matchType && matchAmenities
    })

    if (sortBy === 'price-asc') {
      return [...matches].sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'price-desc') {
      return [...matches].sort((a, b) => b.price - a.price)
    }
    if (sortBy === 'sqft-desc') {
      return [...matches].sort((a, b) => b.sqft - a.sqft)
    }
    return matches
  }, [city, maxPrice, minBeds, types, amenities, sortBy])

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='grid gap-5 lg:grid-cols-12'>
          <Card className='h-fit min-w-0 shadow-none lg:col-span-3'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
              <CardTitle className='text-base font-semibold'>Filter</CardTitle>
              <Button
                type='button'
                size='sm'
                variant='ghost'
                className='h-8 text-xs'
                onClick={() => {
                  setCity('all')
                  setMaxPrice(2500000)
                  setMinBeds(1)
                  setTypes([])
                  setAmenities([])
                }}
              >
                Reset
              </Button>
            </CardHeader>
            <CardContent className='space-y-5'>
              <div className='space-y-1.5'>
                <Label className='text-xs'>Location</Label>
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All locations</SelectItem>
                    <SelectItem value='San Francisco'>San Francisco</SelectItem>
                    <SelectItem value='New York'>New York</SelectItem>
                    <SelectItem value='Jakarta'>Jakarta</SelectItem>
                    <SelectItem value='Austin'>Austin</SelectItem>
                    <SelectItem value='Singapore'>Singapore</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-2'>
                <div className='flex justify-between text-xs'>
                  <Label htmlFor='re-max-price'>Max budget</Label>
                  <span className='font-semibold tabular-nums'>
                    ${(maxPrice / 1e6).toFixed(2)}M
                  </span>
                </div>
                <Slider
                  id='re-max-price'
                  aria-label='Max budget'
                  min={500000}
                  max={2500000}
                  step={50000}
                  value={maxPrice}
                  onValueChange={setMaxPrice}
                />
              </div>

              <div className='space-y-2'>
                <Label className='text-xs'>Property type</Label>
                <div className='grid grid-cols-2 gap-2'>
                  {PROPERTY_TYPES.map((t) => (
                    <label
                      key={t}
                      className='flex cursor-pointer items-center gap-2 text-xs'
                    >
                      <Checkbox
                        checked={types.includes(t)}
                        onCheckedChange={(checked) =>
                          setTypes((prev) =>
                            checked
                              ? [...prev, t]
                              : prev.filter((item) => item !== t)
                          )
                        }
                      />
                      {t}
                    </label>
                  ))}
                </div>
              </div>

              <div className='space-y-1.5'>
                <Label className='text-xs'>Bedrooms</Label>
                <Select
                  value={String(minBeds)}
                  onValueChange={(v) => setMinBeds(Number(v))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='1'>Any</SelectItem>
                    <SelectItem value='2'>2+ beds</SelectItem>
                    <SelectItem value='3'>3+ beds</SelectItem>
                    <SelectItem value='4'>4+ beds</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-2'>
                <Label className='text-xs'>Amenities</Label>
                <div className='grid grid-cols-2 gap-1.5'>
                  {[
                    'Pool',
                    'EV Charger',
                    'Gym',
                    'Terrace',
                    'Garden',
                    'Solar',
                    'Smart Lock',
                    'Concierge',
                  ].map((item) => (
                    <label
                      key={item}
                      className='flex cursor-pointer items-center gap-2 text-xs'
                    >
                      <Checkbox
                        checked={amenities.includes(item)}
                        onCheckedChange={(checked) =>
                          setAmenities((prev) =>
                            checked
                              ? [...prev, item]
                              : prev.filter((x) => x !== item)
                          )
                        }
                      />
                      {item}
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className='min-w-0 space-y-4 lg:col-span-9'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <h1 className='text-xl font-bold tracking-tight'>Properties</h1>
              <div className='flex flex-wrap items-center gap-2'>
                <Button
                  type='button'
                  size='sm'
                  variant={showMap ? 'default' : 'outline'}
                  className='h-9 gap-1.5'
                  onClick={() => setShowMap((v) => !v)}
                >
                  <MapPin className='size-3.5' aria-hidden='true' />
                  {showMap ? 'Hide Map' : 'Map View'}
                </Button>
                <Select
                  value={sortBy}
                  onValueChange={(v) =>
                    setSortBy(
                      v as
                        | 'recommended'
                        | 'price-asc'
                        | 'price-desc'
                        | 'sqft-desc'
                    )
                  }
                >
                  <SelectTrigger
                    aria-label='Sort properties'
                    className='h-9 w-44'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='recommended'>Recommended</SelectItem>
                    <SelectItem value='price-asc'>
                      Price: Low to High
                    </SelectItem>
                    <SelectItem value='price-desc'>
                      Price: High to Low
                    </SelectItem>
                    <SelectItem value='sqft-desc'>Largest Sqft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {showMap && filtered.length > 0 && (
              <Card className='shadow-none'>
                <CardHeader className='pb-2'>
                  <CardTitle className='text-sm font-semibold'>
                    Explorer Map Pins ({filtered.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <PropertyLocationMapSvg
                    properties={filtered}
                    selectedId={selectedMapId}
                    onSelect={setSelectedMapId}
                  />
                </CardContent>
              </Card>
            )}

            {filtered.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No properties match your criteria'
                description='Adjust your max budget, bedrooms, or amenity filters.'
                actionLabel='Reset filters'
                onAction={() => {
                  setCity('all')
                  setMaxPrice(2500000)
                  setMinBeds(1)
                  setTypes([])
                  setAmenities([])
                }}
              />
            ) : (
              <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
                {filtered.map((prop) => {
                  const isFav = favorites.has(prop.id)
                  return (
                    <Card
                      key={prop.id}
                      className='overflow-hidden py-0 shadow-none'
                    >
                      <div className='relative aspect-[16/10] w-full overflow-hidden bg-muted'>
                        <img
                          src={getPropertyImage(prop)}
                          alt={prop.title}
                          className='size-full object-cover'
                        />
                        <span className='absolute start-3 bottom-3 rounded-md bg-background/95 px-2.5 py-1 text-xs font-semibold tabular-nums shadow-xs'>
                          ${prop.price.toLocaleString('en-US')}
                        </span>
                        <Button
                          type='button'
                          size='icon'
                          variant='secondary'
                          aria-label={`Favorite ${prop.title}`}
                          className='absolute end-2.5 top-2.5 size-8 rounded-full'
                          onClick={() =>
                            setFavorites((prev) => {
                              const next = new Set(prev)
                              if (next.has(prop.id)) next.delete(prop.id)
                              else next.add(prop.id)
                              return next
                            })
                          }
                        >
                          <Heart
                            className={cn(
                              'size-3.5',
                              isFav && 'fill-rose-500 text-rose-500'
                            )}
                            aria-hidden='true'
                          />
                        </Button>
                      </div>
                      <CardContent className='space-y-2 p-4'>
                        <div className='flex items-start justify-between gap-2'>
                          <Link
                            to='/dashboards/real-estate/detail'
                            search={{ propertyId: prop.id }}
                            className='truncate text-sm font-semibold hover:underline'
                          >
                            {prop.title}
                          </Link>
                          <span className='inline-flex shrink-0 items-center gap-1 text-xs font-medium tabular-nums'>
                            <Star
                              className='size-3.5 fill-amber-500 text-amber-500'
                              aria-hidden='true'
                            />
                            {prop.rating.toFixed(1)}
                          </span>
                        </div>
                        <div className='flex items-center gap-1 text-xs text-muted-foreground'>
                          <MapPin className='size-3' aria-hidden='true' />
                          <span>
                            {prop.city} · {prop.type}
                          </span>
                        </div>
                        <div className='flex items-center gap-3 border-t pt-2.5 text-xs text-muted-foreground tabular-nums'>
                          <span>{prop.beds} beds</span>
                          <span>{prop.baths} baths</span>
                          <span>{prop.sqft.toLocaleString('en-US')} sqft</span>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </Main>
    </>
  )
}
