import { useMemo, useRef, useState } from 'react'
import { differenceInCalendarDays, format } from 'date-fns'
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
  Bath,
  Bed,
  Building2,
  Download,
  EyeOff,
  Heart,
  Home,
  LayoutGrid,
  List,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Ruler,
  Share2,
  TrendingUp,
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
import { createDummyImage } from '@/lib/dummy-image'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import {
  DataTableColumnHeader,
  DataTablePagination,
} from '@/components/data-table'
import { DataTableFacetedFilter } from '@/components/data-table/faceted-filter'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  PROPERTY_LISTINGS,
  PROPERTY_VALUATION_HISTORY,
  type PropertyListing,
  REAL_ESTATE_ANALYTICS_PIE,
  REAL_ESTATE_DEALS,
  REAL_ESTATE_LEADS,
  REAL_ESTATE_PERF_BY_PERIOD,
} from './real-estate-data'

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
        viewBox='0 0 600 280'
        role='img'
        aria-label='Interactive property location map'
        className='h-56 w-full'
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
        <rect width='600' height='280' fill='url(#re-grid)' rx='8' />
        <path
          d='M 30 220 Q 190 120 350 155 T 565 85'
          fill='none'
          stroke='var(--primary)'
          strokeOpacity='0.25'
          strokeWidth='4'
          strokeDasharray='5 5'
        />
        {properties.map((p) => {
          const active = p.id === selectedId
          return (
            <g
              key={p.id}
              onClick={() => onSelect?.(p.id)}
              className='cursor-pointer'
            >
              <circle
                cx={p.coords.x}
                cy={p.coords.y}
                r={active ? 14 : 9}
                fill={active ? 'var(--primary)' : 'var(--chart-2)'}
                opacity={active ? 0.25 : 0.16}
              />
              <circle
                cx={p.coords.x}
                cy={p.coords.y}
                r={6}
                fill={active ? 'var(--primary)' : 'var(--chart-2)'}
                stroke='var(--background)'
                strokeWidth='2'
              />
              <text
                x={p.coords.x + 10}
                y={p.coords.y + 4}
                fill='var(--foreground)'
                fontSize='10'
                fontWeight='600'
              >
                ${(p.price / 1e6).toFixed(2)}M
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
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 15))
  const [filterByDate, setFilterByDate] = useState(true)
  const [leadTab, setLeadTab] = useState<'all' | 'assigned' | 'schedule'>('all')
  const [leadSearch, setLeadSearch] = useState('')
  const [listingSearch, setListingSearch] = useState('')
  const [leadsOpen, setLeadsOpen] = useState(false)
  const [leads, setLeads] = useState(REAL_ESTATE_LEADS)
  const tourSeqRef = useRef(5)

  const scaleFactor = useMemo(() => {
    if (!range?.from || !range?.to) return 1
    const days = Math.max(1, differenceInCalendarDays(range.to, range.from) + 1)
    return Math.min(2, Math.max(0.4, Number((days / 15).toFixed(2))))
  }, [range])

  const selectedIso = date ? format(date, 'yyyy-MM-dd') : null

  const visibleLeads = useMemo(() => {
    const q = leadSearch.trim().toLowerCase()
    return leads.filter((lead) => {
      if (leadTab !== 'all' && lead.status !== leadTab) return false
      if (filterByDate && selectedIso && lead.date !== selectedIso) return false
      if (q && !`${lead.name} ${lead.property}`.toLowerCase().includes(q)) {
        return false
      }
      return true
    })
  }, [leads, leadTab, filterByDate, selectedIso, leadSearch])

  const visibleListings = useMemo(() => {
    const q = listingSearch.trim().toLowerCase()
    if (!q) return PROPERTY_LISTINGS.slice(0, 6)
    return PROPERTY_LISTINGS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q)
    )
  }, [listingSearch])

  const featuredProperty = PROPERTY_LISTINGS[0]
  const portfolioMillions = (6.5 * (0.85 + scaleFactor * 0.15)).toFixed(2)

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Real Estate Portfolio'
          description='Closed volume, featured properties, escrow deals, buyer leads, and showing schedule.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <DateRangePicker value={range} onChange={setRange} />
              <Button
                type='button'
                variant='outline'
                size='sm'
                className='gap-1.5'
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
                  toast.success('Exported real estate inventory (CSV).')
                }}
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
              <Button asChild size='sm' variant='outline'>
                <Link to='/dashboards/real-estate/filter'>Filter explorer</Link>
              </Button>
              <Button asChild size='sm'>
                <Link to='/dashboards/real-estate/list'>All listings</Link>
              </Button>
            </div>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Portfolio Value'
            value={`$${portfolioMillions}M`}
            delta='+12.4% annual appreciation'
            deltaTone='positive'
            icon={<Building2 className='size-4' />}
          />
          <KpiCard
            title='Active Listings'
            value={String(PROPERTY_LISTINGS.length)}
            delta={`${PROPERTY_LISTINGS.filter((p) => p.status === 'pending').length} open escrows`}
            deltaTone='neutral'
            icon={<Home className='size-4' />}
          />
          <KpiCard
            title='Qualified Leads'
            value={String(Math.round(184 * scaleFactor))}
            delta={`+${leads.length} scheduled tours`}
            deltaTone='positive'
            icon={<Users className='size-4' />}
          />
          <KpiCard
            title='Avg. Days on Market'
            value='19 days'
            delta='-6 days faster'
            deltaTone='positive'
            icon={<TrendingUp className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-7'>
            <ChartCard
              title='Performance'
              description='Closed residential sales & leasing volume (USD)'
              caption='Area chart showing closed real estate volume across selected W/M/Y horizon'
              action={
                <Tabs
                  value={perfPeriod}
                  onValueChange={(v) => setPerfPeriod(v as 'W' | 'M' | 'Y')}
                >
                  <TabsList className='h-7'>
                    <TabsTrigger value='W' className='px-2 text-xs'>
                      W
                    </TabsTrigger>
                    <TabsTrigger value='M' className='px-2 text-xs'>
                      M
                    </TabsTrigger>
                    <TabsTrigger value='Y' className='px-2 text-xs'>
                      Y
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              }
            >
              <ResponsiveContainer width='100%' height={250}>
                <AreaChart data={REAL_ESTATE_PERF_BY_PERIOD[perfPeriod]}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='label'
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
                    tickFormatter={(v) => `$${(Number(v) / 1e6).toFixed(1)}M`}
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
                    dataKey='sales'
                    name='Closed Volume'
                    stroke='var(--primary)'
                    fill='var(--primary)'
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-5'>
            <ChartCard
              title='Sales Analytics by Property Type'
              description='Mix across residential & commercial inventory'
              caption='Donut chart showing real estate inventory shares across single family, condo, commercial, and villa'
            >
              <div className='flex flex-col items-center gap-4 sm:flex-row'>
                <div className='h-[190px] w-full max-w-[190px]'>
                  <ResponsiveContainer width='100%' height={190}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={REAL_ESTATE_ANALYTICS_PIE}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={50}
                        outerRadius={76}
                        paddingAngle={3}
                      >
                        {REAL_ESTATE_ANALYTICS_PIE.map((item) => (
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
                  {REAL_ESTATE_ANALYTICS_PIE.map((item) => (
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
                        {item.value}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 overflow-hidden shadow-none lg:col-span-4'>
            <img
              src={createDummyImage({
                title: featuredProperty.title,
                subtitle: `${featuredProperty.city} · $${(featuredProperty.price / 1e6).toFixed(2)}M`,
                variant: 'property',
                width: 520,
                height: 220,
              })}
              alt={featuredProperty.title}
              className='h-36 w-full border-b object-cover'
            />
            <CardHeader className='pb-2'>
              <div className='flex items-center justify-between'>
                <Badge variant='secondary'>Featured Property</Badge>
                <StatusBadge label={featuredProperty.status} tone='success' />
              </div>
              <CardTitle className='text-base font-semibold'>
                {featuredProperty.title}
              </CardTitle>
              <CardDescription className='text-xs'>
                {featuredProperty.city} · {featuredProperty.beds} bd ·{' '}
                {featuredProperty.baths} ba ·{' '}
                {featuredProperty.sqft.toLocaleString('en-US')} sqft
              </CardDescription>
            </CardHeader>
            <CardFooter className='justify-between border-t pt-3'>
              <span className='font-bold tabular-nums'>
                ${featuredProperty.price.toLocaleString('en-US')}
              </span>
              <Button asChild size='sm' variant='outline'>
                <Link
                  to='/dashboards/real-estate/detail'
                  search={{ propertyId: featuredProperty.id }}
                >
                  Inspect
                </Link>
              </Button>
            </CardFooter>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>Deals</CardTitle>
              <CardDescription className='text-xs'>
                Active closing & underwriting escrows
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-3 text-xs'>
              {REAL_ESTATE_DEALS.map((deal) => (
                <div
                  key={deal.id}
                  className='space-y-1.5 rounded-md border p-3'
                >
                  <div className='flex items-center justify-between gap-2'>
                    <span className='font-semibold'>{deal.title}</span>
                    <span className='font-medium tabular-nums'>
                      {deal.value}
                    </span>
                  </div>
                  <div className='flex justify-between text-muted-foreground'>
                    <span>{deal.buyer}</span>
                    <span>{deal.stage}</span>
                  </div>
                  <Progress value={deal.progress} className='h-1.5' />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Property Overview
              </CardTitle>
              <CardDescription className='text-xs'>
                Cross-market yield & occupancy snapshot
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-3 text-xs'>
              <div className='flex items-center justify-between rounded-md border p-3'>
                <span className='text-muted-foreground'>
                  Leased Residential
                </span>
                <span className='font-semibold tabular-nums'>
                  94.2% occupied
                </span>
              </div>
              <div className='flex items-center justify-between rounded-md border p-3'>
                <span className='text-muted-foreground'>
                  Blended Gross Yield
                </span>
                <span className='font-semibold tabular-nums'>5.8% annual</span>
              </div>
              <div className='flex items-center justify-between rounded-md border p-3'>
                <span className='text-muted-foreground'>Closing Pipeline</span>
                <Badge variant='secondary'>$4.82M pending</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-5'>
            <CardHeader className='space-y-2'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <div>
                  <CardTitle className='text-base font-semibold'>
                    Leads & Showings
                  </CardTitle>
                  <p className='text-xs text-muted-foreground'>
                    {filterByDate && date
                      ? `Showings for ${format(date, 'MMM dd, yyyy')}`
                      : 'All scheduled buyer leads'}
                  </p>
                </div>
                <div className='flex items-center gap-1'>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    className='h-7 text-xs'
                    onClick={() => setFilterByDate((v) => !v)}
                  >
                    {filterByDate ? 'All dates' : 'By date'}
                  </Button>
                  <Button
                    type='button'
                    size='sm'
                    variant='ghost'
                    className='h-7 text-xs'
                    onClick={() => setLeadsOpen(true)}
                  >
                    View all leads
                  </Button>
                </div>
              </div>
              <div className='flex flex-wrap items-center gap-2'>
                <Tabs
                  value={leadTab}
                  onValueChange={(v) =>
                    setLeadTab(v as 'all' | 'assigned' | 'schedule')
                  }
                >
                  <TabsList className='h-7'>
                    <TabsTrigger value='all' className='px-2 text-xs'>
                      All
                    </TabsTrigger>
                    <TabsTrigger value='assigned' className='px-2 text-xs'>
                      Assigned
                    </TabsTrigger>
                    <TabsTrigger value='schedule' className='px-2 text-xs'>
                      My Schedule
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <Input
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder='Filter leads...'
                  aria-label='Filter buyer leads'
                  className='h-7 flex-1 text-xs'
                />
              </div>
            </CardHeader>
            <CardContent className='space-y-3'>
              <Calendar
                mode='single'
                selected={date}
                onSelect={(next) => {
                  setDate(next)
                  setFilterByDate(true)
                }}
                className='rounded-md border p-2'
              />
              <Button
                type='button'
                variant='outline'
                size='sm'
                className='w-full gap-1.5'
                onClick={() => {
                  const dateIso = selectedIso ?? '2026-12-15'
                  const nextId = `lead-${tourSeqRef.current}`
                  tourSeqRef.current += 1
                  setLeads((prev) => [
                    {
                      id: nextId,
                      name: 'VIP Buyer Tour',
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
                <Plus className='size-3.5' />
                Schedule showing on date
              </Button>
              {visibleLeads.length === 0 ? (
                <DataState
                  variant='filtered-empty'
                  title='No showings on this filter'
                  description='Switch to All dates or reset your lead filter.'
                  actionLabel='Show all leads'
                  onAction={() => {
                    setFilterByDate(false)
                    setLeadTab('all')
                    setLeadSearch('')
                  }}
                />
              ) : (
                visibleLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className='flex items-center justify-between gap-2 rounded-md border p-2.5 text-xs'
                  >
                    <div className='min-w-0'>
                      <div className='truncate font-medium'>
                        {lead.name} · {lead.property}
                      </div>
                      <div className='text-muted-foreground'>
                        {lead.date} at {lead.time} · {lead.budget}
                      </div>
                    </div>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-7 shrink-0 gap-1'
                      onClick={() =>
                        toast.info(`Dialing buyer lead: ${lead.name}`)
                      }
                    >
                      <Phone className='size-3' aria-hidden='true' />
                      Call
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-7'>
            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Active Listings
              </CardTitle>
              <Input
                value={listingSearch}
                onChange={(e) => setListingSearch(e.target.value)}
                placeholder='Search properties...'
                aria-label='Filter active properties'
                className='h-8 w-52 text-xs'
              />
            </CardHeader>
            <CardContent className='px-0'>
              {visibleListings.length === 0 ? (
                <div className='px-6 pb-4'>
                  <DataState
                    variant='filtered-empty'
                    title='No matching properties'
                    description='Clear search query to inspect active listings.'
                    actionLabel='Reset search'
                    onAction={() => setListingSearch('')}
                  />
                </div>
              ) : (
                <div className='overflow-x-auto'>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='ps-6'>Property</TableHead>
                        <TableHead>City</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className='pe-6 text-end'>Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleListings.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className='ps-6 font-medium'>
                            <Link
                              to='/dashboards/real-estate/detail'
                              search={{ propertyId: p.id }}
                              className='hover:underline'
                            >
                              {p.title}
                            </Link>
                          </TableCell>
                          <TableCell>{p.city}</TableCell>
                          <TableCell>{p.type}</TableCell>
                          <TableCell>
                            <StatusBadge
                              label={p.status}
                              tone={
                                p.status === 'active' ? 'success' : 'warning'
                              }
                            />
                          </TableCell>
                          <TableCell className='pe-6 text-end font-semibold tabular-nums'>
                            ${p.price.toLocaleString('en-US')}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </Main>

      <Dialog open={leadsOpen} onOpenChange={setLeadsOpen}>
        <DialogContent className='sm:max-w-lg'>
          <DialogHeader>
            <DialogTitle>All Scheduled Leads ({leads.length})</DialogTitle>
            <DialogDescription>
              Full pipeline of buyer tour requests across active listings.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-2 text-xs'>
            {leads.map((l) => (
              <div
                key={l.id}
                className='flex items-center justify-between rounded-md border p-3'
              >
                <div>
                  <div className='font-semibold'>
                    {l.name} · {l.property}
                  </div>
                  <div className='text-muted-foreground'>
                    {l.date} at {l.time} · Budget {l.budget}
                  </div>
                </div>
                <Button asChild size='sm' variant='outline'>
                  <Link
                    to='/dashboards/real-estate/detail'
                    search={{ propertyId: l.propertyId }}
                  >
                    View unit
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function RealEstateList() {
  const [listings, setListings] = useState<PropertyListing[]>(PROPERTY_LISTINGS)
  const [view, setView] = useState<'grid' | 'table'>('table')
  const [query, setQuery] = useState('')
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [typeFilter, setTypeFilter] = useState('all')
  const [favorites, setFavorites] = useState<Set<string>>(new Set())

  const [addOpen, setAddOpen] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newCity, setNewCity] = useState('Jakarta')
  const [newPrice, setNewPrice] = useState('1150000')
  const [newType, setNewType] = useState<PropertyListing['type']>('Villa')
  const [newBeds, setNewBeds] = useState('4')
  const [newSqft, setNewSqft] = useState('2800')
  const [formError, setFormError] = useState('')
  const propSeqRef = useRef(20)

  const filtered = useMemo(
    () =>
      listings.filter(
        (p) =>
          (typeFilter === 'all' || p.type === typeFilter) &&
          (p.title.toLowerCase().includes(query.toLowerCase()) ||
            p.city.toLowerCase().includes(query.toLowerCase()))
      ),
    [listings, typeFilter, query]
  )

  const columns = useMemo<ColumnDef<PropertyListing>[]>(
    () => [
      {
        accessorKey: 'title',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Property' />
        ),
        cell: ({ row }) => (
          <div>
            <Link
              to='/dashboards/real-estate/detail'
              search={{ propertyId: row.original.id }}
              className='font-medium hover:underline'
            >
              {row.original.title}
            </Link>
            <div className='text-xs text-muted-foreground'>
              {row.original.city}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'type',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Type' />
        ),
        cell: ({ row }) => (
          <Badge variant='secondary'>{row.original.type}</Badge>
        ),
        filterFn: (row, id, val: string[]) =>
          !val?.length || val.includes(String(row.getValue(id))),
      },
      {
        accessorKey: 'status',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.status}
            tone={row.original.status === 'active' ? 'success' : 'warning'}
          />
        ),
        filterFn: (row, id, val: string[]) =>
          !val?.length || val.includes(String(row.getValue(id))),
      },
      {
        accessorKey: 'sqft',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Sqft' />
        ),
        cell: ({ row }) => (
          <span className='tabular-nums'>
            {row.original.sqft.toLocaleString('en-US')} sqft
          </span>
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
        id: 'actions',
        header: 'Inspect',
        cell: ({ row }) => (
          <Button asChild size='sm' variant='outline'>
            <Link
              to='/dashboards/real-estate/detail'
              search={{ propertyId: row.original.id }}
            >
              Inspect
            </Link>
          </Button>
        ),
      },
    ],
    []
  )

  const table = useReactTable({
    data: filtered,
    columns,
    state: { columnFilters, sorting },
    onColumnFiltersChange: setColumnFilters,
    onSortingChange: setSorting,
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
      <Main className='space-y-4'>
        <PageHeader
          title='Property Listings'
          description='Residential homes, urban condos, commercial studios, and estates across offices.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger
                  aria-label='Filter property type'
                  className='h-9 w-36'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All types</SelectItem>
                  <SelectItem value='Villa'>Villa</SelectItem>
                  <SelectItem value='Condo'>Condo</SelectItem>
                  <SelectItem value='House'>House</SelectItem>
                  <SelectItem value='Apartment'>Apartment</SelectItem>
                  <SelectItem value='Office'>Office</SelectItem>
                  <SelectItem value='Commercial'>Commercial</SelectItem>
                </SelectContent>
              </Select>
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search street or city...'
                aria-label='Search property listings'
                className='h-9 w-48'
              />
              <div className='flex items-center gap-1'>
                <Button
                  type='button'
                  size='icon'
                  variant={view === 'grid' ? 'default' : 'outline'}
                  aria-label='Property grid view'
                  onClick={() => setView('grid')}
                >
                  <LayoutGrid className='size-4' />
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant={view === 'table' ? 'default' : 'outline'}
                  aria-label='Property table view'
                  onClick={() => setView('table')}
                >
                  <List className='size-4' />
                </Button>
              </div>
              <Button
                type='button'
                size='sm'
                onClick={() => {
                  setFormError('')
                  setAddOpen(true)
                }}
                className='gap-1.5'
              >
                <Plus className='size-4' />
                Add property
              </Button>
            </div>
          }
        />

        {filtered.length === 0 ? (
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
        ) : view === 'table' ? (
          <Card className='min-w-0 shadow-none'>
            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Listings Directory
              </CardTitle>
              <div className='flex flex-wrap gap-2'>
                <DataTableFacetedFilter
                  column={table.getColumn('status')}
                  title='Status'
                  options={[
                    { label: 'Active', value: 'active' },
                    { label: 'Pending', value: 'pending' },
                  ]}
                />
                <DataTableFacetedFilter
                  column={table.getColumn('type')}
                  title='Type'
                  options={[
                    { label: 'Villa', value: 'Villa' },
                    { label: 'Condo', value: 'Condo' },
                    { label: 'House', value: 'House' },
                    { label: 'Apartment', value: 'Apartment' },
                    { label: 'Office', value: 'Office' },
                    { label: 'Commercial', value: 'Commercial' },
                  ]}
                />
              </div>
            </CardHeader>
            <CardContent className='space-y-4 px-0'>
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
            </CardContent>
          </Card>
        ) : (
          <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
            {filtered.map((prop) => {
              const fav = favorites.has(prop.id)
              return (
                <Card key={prop.id} className='overflow-hidden shadow-none'>
                  <img
                    src={createDummyImage({
                      title: prop.title,
                      subtitle: `${prop.city} · $${(prop.price / 1e6).toFixed(2)}M`,
                      variant: 'property',
                      width: 600,
                      height: 280,
                    })}
                    alt={prop.title}
                    className='h-44 w-full border-b object-cover'
                  />
                  <CardHeader className='flex flex-row items-start justify-between space-y-0'>
                    <div>
                      <div className='mb-1.5 flex items-center gap-2'>
                        <Badge variant='secondary'>{prop.type}</Badge>
                        <StatusBadge
                          label={prop.status}
                          tone={
                            prop.status === 'active' ? 'success' : 'warning'
                          }
                        />
                      </div>
                      <CardTitle className='text-base font-semibold'>
                        {prop.title}
                      </CardTitle>
                      <p className='flex items-center gap-1 text-xs text-muted-foreground'>
                        <MapPin className='size-3' aria-hidden='true' />
                        {prop.city}
                      </p>
                    </div>
                    <Button
                      type='button'
                      size='icon'
                      variant='ghost'
                      aria-label={`Favorite ${prop.title}`}
                      aria-pressed={fav}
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
                          'size-4',
                          fav && 'fill-current text-rose-500'
                        )}
                        aria-hidden='true'
                      />
                    </Button>
                  </CardHeader>
                  <CardContent className='flex flex-wrap items-center gap-4 text-xs text-muted-foreground'>
                    <span className='flex items-center gap-1'>
                      <Bed className='size-3.5' /> {prop.beds} bd
                    </span>
                    <span className='flex items-center gap-1'>
                      <Bath className='size-3.5' /> {prop.baths} ba
                    </span>
                    <span className='flex items-center gap-1'>
                      <Ruler className='size-3.5' />{' '}
                      {prop.sqft.toLocaleString('en-US')} sqft
                    </span>
                  </CardContent>
                  <CardFooter className='justify-between border-t pt-4'>
                    <span className='text-lg font-bold tabular-nums'>
                      ${prop.price.toLocaleString('en-US')}
                    </span>
                    <Button asChild size='sm'>
                      <Link
                        to='/dashboards/real-estate/detail'
                        search={{ propertyId: prop.id }}
                      >
                        Inspect property
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        )}

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent className='sm:max-w-md'>
            <DialogHeader>
              <DialogTitle>Add property listing</DialogTitle>
              <DialogDescription>
                Register a demo property in the active portfolio catalog.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='re-new-title'>Property name</Label>
                <Input
                  id='re-new-title'
                  value={newTitle}
                  onChange={(e) => {
                    setNewTitle(e.target.value)
                    setFormError('')
                  }}
                  placeholder='Kemang Atrium Villa'
                />
              </div>
              <div className='grid grid-cols-2 gap-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='re-new-city'>City</Label>
                  <Input
                    id='re-new-city'
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label>Type</Label>
                  <Select
                    value={newType}
                    onValueChange={(v) =>
                      setNewType(v as PropertyListing['type'])
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='Villa'>Villa</SelectItem>
                      <SelectItem value='Condo'>Condo</SelectItem>
                      <SelectItem value='House'>House</SelectItem>
                      <SelectItem value='Apartment'>Apartment</SelectItem>
                      <SelectItem value='Office'>Office</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className='grid grid-cols-3 gap-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='re-new-price'>Price (USD)</Label>
                  <Input
                    id='re-new-price'
                    type='number'
                    min={1000}
                    value={newPrice}
                    onChange={(e) => {
                      setNewPrice(e.target.value)
                      setFormError('')
                    }}
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='re-new-beds'>Beds</Label>
                  <Input
                    id='re-new-beds'
                    type='number'
                    min={1}
                    value={newBeds}
                    onChange={(e) => setNewBeds(e.target.value)}
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='re-new-sqft'>Sqft</Label>
                  <Input
                    id='re-new-sqft'
                    type='number'
                    min={200}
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
              <Button
                type='button'
                onClick={() => {
                  const parsedPrice = Number(newPrice)
                  if (!newTitle.trim()) {
                    setFormError('Property title is required.')
                    return
                  }
                  if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
                    setFormError('Price must be greater than $0.')
                    return
                  }
                  const nextId = `prop-${propSeqRef.current}`
                  propSeqRef.current += 1
                  setListings((prev) => [
                    {
                      ...PROPERTY_LISTINGS[0],
                      id: nextId,
                      title: newTitle.trim(),
                      city: newCity.trim() || 'Jakarta',
                      type: newType,
                      price: parsedPrice,
                      beds: Math.max(1, Number(newBeds) || 3),
                      baths: 3,
                      sqft: Math.max(400, Number(newSqft) || 2400),
                      amenities: ['Pool', 'Solar', 'Smart Lock'],
                      status: 'active',
                    },
                    ...prev,
                  ])
                  setNewTitle('')
                  setAddOpen(false)
                  toast.success(`Added "${newTitle.trim()}" to portfolio.`)
                }}
              >
                Save listing
              </Button>
            </DialogFooter>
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
  const [expandedDesc, setExpandedDesc] = useState(false)
  const [historyYear, setHistoryYear] = useState('all')
  const [slide, setSlide] = useState(0)
  const [senderContact, setSenderContact] = useState('')
  const [msg, setMsg] = useState('')
  const [inquiryError, setInquiryError] = useState('')
  const [editTitle, setEditTitle] = useState(initialProperty.title)
  const [editPrice, setEditPrice] = useState(String(initialProperty.price))
  const [downPaymentPct, setDownPaymentPct] = useState(20)
  const slides = ['Exterior Facade', 'Double-Height Living', 'Chef Kitchen']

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
      <Main className='space-y-4'>
        <PageHeader
          title={`${property.title} · ${property.city}`}
          description={`${property.beds} Beds · ${property.baths} Baths · ${property.sqft.toLocaleString('en-US')} sqft · Listed at $${property.price.toLocaleString('en-US')}${hidden ? ' · Hidden from public' : ''}`}
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <Button
                type='button'
                variant='outline'
                size='sm'
                className='gap-1.5'
                onClick={() => setEditOpen(true)}
              >
                <Pencil className='size-3.5' />
                Edit
              </Button>
              <Button
                type='button'
                variant='outline'
                size='sm'
                className='gap-1.5'
                onClick={async () => {
                  try {
                    await navigator.clipboard?.writeText(window.location.href)
                    toast.success('Copied property share link to clipboard.')
                  } catch {
                    toast.success(`Prepared share link for ${property.title}.`)
                  }
                }}
              >
                <Share2 className='size-3.5' />
                Share
              </Button>
              <Button
                type='button'
                variant={hidden ? 'secondary' : 'outline'}
                size='sm'
                className='gap-1.5'
                onClick={() => {
                  setHidden((prev) => !prev)
                  toast.info(
                    hidden
                      ? 'Restored listing visibility.'
                      : 'Hidden listing from public explorer (demo).'
                  )
                }}
              >
                <EyeOff className='size-3.5' />
                {hidden ? 'Unhide' : 'Hide'}
              </Button>
              <Button
                type='button'
                size='sm'
                onClick={() => setPrequalOpen(true)}
              >
                Get pre-qualified
              </Button>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => setGalleryOpen(true)}
              >
                Open photo sheet
              </Button>
            </div>
          }
        />

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 space-y-4 lg:col-span-8'>
            <Card className='shadow-none'>
              <CardContent className='space-y-3 pt-6'>
                <img
                  src={createDummyImage({
                    title: property.title,
                    subtitle: `${slides[slide]} · ${property.city}`,
                    variant: 'property',
                    width: 720,
                    height: 360,
                  })}
                  alt={`${property.title} — ${slides[slide]}`}
                  className='h-64 w-full rounded-lg border object-cover sm:h-72'
                />
                <div className='flex flex-wrap gap-2 sm:grid sm:grid-cols-3'>
                  {slides.map((label, idx) => (
                    <Button
                      key={label}
                      type='button'
                      size='sm'
                      variant={slide === idx ? 'default' : 'outline'}
                      onClick={() => setSlide(idx)}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
                <div className='flex flex-wrap gap-1.5 pt-1'>
                  {property.amenities.map((amenity) => (
                    <Badge key={amenity} variant='secondary'>
                      {amenity}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  What&apos;s special
                </CardTitle>
              </CardHeader>
              <CardContent className='grid gap-3 text-xs sm:grid-cols-3'>
                <div className='rounded-md border p-3'>
                  <div className='text-muted-foreground'>Architecture Type</div>
                  <div className='mt-0.5 font-semibold'>{property.type}</div>
                </div>
                <div className='rounded-md border p-3'>
                  <div className='text-muted-foreground'>Year Built</div>
                  <div className='mt-0.5 font-semibold tabular-nums'>
                    {property.yearBuilt}
                  </div>
                </div>
                <div className='rounded-md border p-3'>
                  <div className='text-muted-foreground'>Price / Sqft</div>
                  <div className='mt-0.5 font-semibold tabular-nums'>
                    ${Math.round(property.price / property.sqft)} / sqft
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className='shadow-none'>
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
                  variant='link'
                  size='sm'
                  className='h-auto p-0 text-xs'
                  onClick={() => setExpandedDesc((v) => !v)}
                >
                  {expandedDesc ? 'Show less' : 'Read more'}
                </Button>
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Estimated market value
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='grid gap-3 text-xs sm:grid-cols-3'>
                  <div className='rounded-md border p-3'>
                    <div className='text-muted-foreground'>Zestimate®</div>
                    <div className='mt-0.5 text-base font-bold tabular-nums'>
                      ${property.zestimate.toLocaleString('en-US')}
                    </div>
                  </div>
                  <div className='rounded-md border p-3'>
                    <div className='text-muted-foreground'>Sales Range</div>
                    <div className='mt-0.5 text-base font-bold tabular-nums'>
                      ${(property.salesRange[0] / 1e6).toFixed(2)}M – $
                      {(property.salesRange[1] / 1e6).toFixed(2)}M
                    </div>
                  </div>
                  <div className='rounded-md border p-3'>
                    <div className='text-muted-foreground'>Est. Rent / mo</div>
                    <div className='mt-0.5 text-base font-bold tabular-nums'>
                      ${property.estRent.toLocaleString('en-US')}/mo
                    </div>
                  </div>
                </div>
                <ResponsiveContainer width='100%' height={200}>
                  <AreaChart data={PROPERTY_VALUATION_HISTORY}>
                    <XAxis
                      dataKey='year'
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
                      tickFormatter={(v) => `$${(Number(v) / 1e6).toFixed(1)}M`}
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
                      dataKey='estimate'
                      stroke='var(--primary)'
                      fill='var(--primary)'
                      fillOpacity={0.2}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0'>
                <CardTitle className='text-base font-semibold'>
                  Price &amp; Tax History
                </CardTitle>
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
              </CardHeader>
              <CardContent className='px-0'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Date</TableHead>
                      <TableHead>Event</TableHead>
                      <TableHead className='pe-6 text-end'>Valuation</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredHistory.map((h) => (
                      <TableRow key={`${h.date}-${h.event}`}>
                        <TableCell className='ps-6 tabular-nums'>
                          {h.date}
                        </TableCell>
                        <TableCell>{h.event}</TableCell>
                        <TableCell className='pe-6 text-end font-semibold tabular-nums'>
                          ${h.price.toLocaleString('en-US')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          <div className='min-w-0 space-y-4 lg:col-span-4'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Contact Listing Agent
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3'>
                <div className='rounded-md border bg-muted/20 p-3 text-sm'>
                  <div className='font-semibold'>{property.agent}</div>
                  <div className='text-xs text-muted-foreground'>
                    {property.agentTitle} · License {property.agentLicense}
                  </div>
                </div>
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
                  className='w-full'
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

            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Location Map
                </CardTitle>
                <CardDescription className='text-xs'>
                  {property.city} corridor · Walk Score 91 · Transit 86
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PropertyLocationMapSvg
                  properties={[property]}
                  selectedId={property.id}
                />
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Monthly Ownership Estimate
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-2 text-xs'>
                <div className='text-2xl font-bold tabular-nums'>
                  ${monthlyEst.toLocaleString('en-US')}/mo
                </div>
                <p className='text-muted-foreground'>
                  Based on {downPaymentPct}% down at 6.20% fixed APR (30 yr).
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        <Dialog open={galleryOpen} onOpenChange={setGalleryOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Gallery · {slides[slide]}</DialogTitle>
              <DialogDescription className='sr-only'>
                Inspect full-width architectural frame preview for this room.
              </DialogDescription>
            </DialogHeader>
            <img
              src={createDummyImage({
                title: property.title,
                subtitle: `${slides[slide]} · High-Resolution Frame`,
                variant: 'property',
                width: 720,
                height: 400,
              })}
              alt={`Full inspection — ${slides[slide]}`}
              className='h-64 w-full rounded-md border object-cover'
            />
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
      <Main className='space-y-4'>
        <PageHeader
          title='Property Explorer'
          description='Faceted inventory search across cities, classes, amenities, sorting, and live corridor pins.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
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
                  <SelectItem value='price-asc'>Price: Low to High</SelectItem>
                  <SelectItem value='price-desc'>Price: High to Low</SelectItem>
                  <SelectItem value='sqft-desc'>Largest Sqft</SelectItem>
                </SelectContent>
              </Select>
              <Button
                type='button'
                size='sm'
                variant={showMap ? 'default' : 'outline'}
                className='gap-1.5'
                onClick={() => setShowMap((v) => !v)}
              >
                <MapPin className='size-3.5' />
                {showMap ? 'Hide Map' : 'Map View'}
              </Button>
            </div>
          }
        />

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='h-fit min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>Filters</CardTitle>
              <Button
                type='button'
                size='sm'
                variant='ghost'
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
                <Label>Location</Label>
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All markets</SelectItem>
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
                <Label className='text-xs'>Min Bedrooms</Label>
                <div className='grid grid-cols-4 gap-1.5'>
                  {[1, 2, 3, 4].map((count) => (
                    <Button
                      key={count}
                      type='button'
                      size='sm'
                      variant={minBeds === count ? 'default' : 'outline'}
                      onClick={() => setMinBeds(count)}
                    >
                      {count}+
                    </Button>
                  ))}
                </div>
              </div>

              <div className='space-y-2'>
                <Label className='text-xs'>Property type</Label>
                <div className='grid grid-cols-2 gap-1.5'>
                  {[
                    'Villa',
                    'Condo',
                    'House',
                    'Apartment',
                    'Office',
                    'Commercial',
                  ].map((t) => (
                    <label
                      key={t}
                      className='flex cursor-pointer items-center gap-2 text-sm'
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
                      className='flex cursor-pointer items-center gap-2 text-sm'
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

          <div className='min-w-0 space-y-4 lg:col-span-8'>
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
              <div className='grid gap-4 md:grid-cols-2'>
                {filtered.map((prop) => (
                  <Card key={prop.id} className='overflow-hidden shadow-none'>
                    <img
                      src={createDummyImage({
                        title: prop.title,
                        subtitle: `${prop.city} · ${prop.beds}bd`,
                        variant: 'property',
                        width: 520,
                        height: 240,
                      })}
                      alt={prop.title}
                      className='h-36 w-full border-b object-cover'
                    />
                    <CardHeader>
                      <Badge variant='secondary' className='mb-1 w-fit'>
                        {prop.type} · {prop.city}
                      </Badge>
                      <CardTitle className='text-base font-semibold'>
                        {prop.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className='space-y-2 text-xs text-muted-foreground'>
                      <div>
                        {prop.beds} bd · {prop.baths} ba ·{' '}
                        {prop.sqft.toLocaleString('en-US')} sqft
                      </div>
                      <div className='flex flex-wrap gap-1'>
                        {prop.amenities.map((a) => (
                          <Badge
                            key={a}
                            variant='outline'
                            className='text-[10px]'
                          >
                            {a}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                    <CardFooter className='justify-between border-t pt-3'>
                      <span className='font-bold tabular-nums'>
                        ${prop.price.toLocaleString('en-US')}
                      </span>
                      <Button asChild size='sm' variant='outline'>
                        <Link
                          to='/dashboards/real-estate/detail'
                          search={{ propertyId: prop.id }}
                        >
                          View
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </Main>
    </>
  )
}
