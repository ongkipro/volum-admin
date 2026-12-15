import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { Link } from '@tanstack/react-router'
import {
  Bath,
  Bed,
  Building2,
  Download,
  Heart,
  Home,
  MapPin,
  Phone,
  Plus,
  Ruler,
  TrendingUp,
  Users,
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
import { createDummyImage } from '@/lib/dummy-image'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Card,
  CardContent,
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
import { Textarea } from '@/components/ui/textarea'
import { ChartCard } from '@/components/dashboard/chart-card'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  PROPERTY_LISTINGS,
  PROPERTY_VALUATION_HISTORY,
  REAL_ESTATE_ANALYTICS_PIE,
  REAL_ESTATE_PERF_SERIES,
} from './real-estate-data'

export function RealEstateOverview() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 15))
  const [tours, setTours] = useState([
    'Darius Vance · 742 Evergreen',
    'Maya Lin · Mercer 12A',
  ])

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Real Estate Portfolio'
          description='Closed volume, active residential inventory, buyer inquiries, and showing calendar.'
          actions={
            <div className='flex flex-wrap gap-2'>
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
            value='$6.50M'
            delta='+12.4% annual appreciation'
            deltaTone='positive'
            icon={<Building2 className='size-4' />}
          />
          <KpiCard
            title='Active Listings'
            value='42'
            delta='9 open escrows'
            deltaTone='neutral'
            icon={<Home className='size-4' />}
          />
          <KpiCard
            title='Qualified Leads'
            value='184'
            delta='+24 scheduled tours'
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
              title='Sales Volume Trend'
              description='Closed residential sales (USD)'
              caption='Area chart showing monthly closed real estate volume from July to December'
            >
              <ResponsiveContainer width='100%' height={250}>
                <AreaChart data={REAL_ESTATE_PERF_SERIES}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='month'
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
          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Scheduled Tours & Leads
              </CardTitle>
              <p className='text-xs text-muted-foreground'>
                {date
                  ? `Showings for ${format(date, 'MMM dd, yyyy')}`
                  : 'Select a showing date'}
              </p>
            </CardHeader>
            <CardContent className='space-y-4'>
              <Calendar
                mode='single'
                selected={date}
                onSelect={setDate}
                className='rounded-md border p-2'
              />
              <Button
                type='button'
                variant='outline'
                size='sm'
                className='w-full gap-1.5'
                onClick={() => {
                  const dateTag = date ? format(date, 'MMM dd') : 'Dec 15'
                  setTours((prev) => [
                    `VIP Buyer Tour (${dateTag}) · Austin Hillside`,
                    ...prev,
                  ])
                  toast.success(`Scheduled property tour for ${dateTag}.`)
                }}
              >
                <Plus className='size-3.5' />
                Schedule showing on date
              </Button>
              {tours.map((lead) => (
                <div
                  key={lead}
                  className='flex items-center justify-between rounded-md border p-2.5 text-xs'
                >
                  <span className='font-medium'>{lead}</span>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    className='h-7 gap-1'
                    onClick={() => toast.info(`Dialing buyer lead: ${lead}`)}
                  >
                    <Phone className='size-3' aria-hidden='true' />
                    Call
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-8'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Active Listings
              </CardTitle>
            </CardHeader>
            <CardContent className='px-0'>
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
                    {PROPERTY_LISTINGS.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className='ps-6 font-medium'>
                          <Link
                            to='/dashboards/real-estate/detail'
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
                            tone={p.status === 'active' ? 'success' : 'warning'}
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
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}

export function RealEstateList() {
  const [listings, setListings] = useState(PROPERTY_LISTINGS)
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [addOpen, setAddOpen] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newCity, setNewCity] = useState('Jakarta')
  const [newPrice, setNewPrice] = useState('1150000')

  const filtered = listings.filter(
    (p) =>
      (typeFilter === 'all' || p.type === typeFilter) &&
      (p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.city.toLowerCase().includes(query.toLowerCase()))
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Property Listings'
          description='Residential homes, urban condos, and luxury estates managed across offices.'
          actions={
            <div className='flex flex-wrap gap-2'>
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
                </SelectContent>
              </Select>
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search street or city...'
                aria-label='Search property listings'
                className='h-9 w-52'
              />
              <Button
                type='button'
                size='sm'
                onClick={() => setAddOpen(true)}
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
            description='Reset filters to browse residential and luxury listings.'
            actionLabel='Reset filters'
            onAction={() => {
              setTypeFilter('all')
              setQuery('')
            }}
          />
        ) : (
          <div className='grid gap-4 md:grid-cols-2'>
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
                      <Link to='/dashboards/real-estate/detail'>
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
          <DialogContent className='sm:max-w-sm'>
            <DialogHeader>
              <DialogTitle>Add property listing</DialogTitle>
              <DialogDescription>
                Register a demo residence in the active portfolio grid.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='re-new-title'>Property name</Label>
                <Input
                  id='re-new-title'
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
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
                  <Label htmlFor='re-new-price'>Price (USD)</Label>
                  <Input
                    id='re-new-price'
                    type='number'
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                  />
                </div>
              </div>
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
                  if (!newTitle.trim()) return
                  setListings((prev) => [
                    {
                      id: `prop-${Date.now()}`,
                      title: newTitle.trim(),
                      city: newCity.trim() || 'Jakarta',
                      type: 'Villa',
                      price: Number(newPrice) || 1200000,
                      beds: 4,
                      baths: 3,
                      sqft: 2800,
                      amenities: ['Pool', 'Solar', 'Smart Lock'],
                      status: 'active',
                      agent: 'Nadia Kusuma',
                    },
                    ...prev,
                  ])
                  setNewTitle('')
                  setAddOpen(false)
                  toast.success('Added new property listing.')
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

export function RealEstateDetail() {
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [slide, setSlide] = useState(0)
  const [msg, setMsg] = useState('')
  const slides = ['Exterior Facade', 'Double-Height Living', 'Chef Kitchen']

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='742 Evergreen Villa · San Francisco'
          description='4 Beds · 3 Baths · 3,180 sqft · Listed at $2,450,000'
          actions={
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => setGalleryOpen(true)}
            >
              Open photo sheet
            </Button>
          }
        />

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='space-y-4 lg:col-span-8'>
            <Card className='shadow-none'>
              <CardContent className='space-y-3 pt-6'>
                <img
                  src={createDummyImage({
                    title: '742 Evergreen Villa',
                    subtitle: `${slides[slide]} · San Francisco`,
                    variant: 'property',
                    width: 720,
                    height: 360,
                  })}
                  alt={`742 Evergreen Villa — ${slides[slide]}`}
                  className='h-64 w-full rounded-lg border object-cover sm:h-72'
                />
                <div className='grid grid-cols-3 gap-2'>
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
                  {['Pool', 'EV Charger', 'Smart Lock', 'Solar Array'].map(
                    (amenity) => (
                      <Badge key={amenity} variant='secondary'>
                        {amenity}
                      </Badge>
                    )
                  )}
                </div>
              </CardContent>
            </Card>

            <ChartCard
              title='Estimated Valuation History'
              description='Appraised benchmark vs Est. monthly rent ($9,400/mo)'
              caption='Area chart showing 5-year estimated valuation appreciation'
            >
              <ResponsiveContainer width='100%' height={220}>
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
            </ChartCard>
          </div>

          <Card className='h-fit shadow-none lg:col-span-4'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Contact Listing Agent
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='rounded-md border bg-muted/20 p-3 text-sm'>
                <div className='font-semibold'>Nadia Kusuma</div>
                <div className='text-xs text-muted-foreground'>
                  Senior Luxury Broker · License #019482
                </div>
              </div>
              <Textarea
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder='Request private showing times...'
                aria-label='Message listing agent'
                className='min-h-24'
              />
              <Button
                type='button'
                className='w-full'
                onClick={() => {
                  if (!msg.trim()) return
                  setMsg('')
                  toast.success('Inquiry delivered to Nadia Kusuma (demo).')
                }}
              >
                Send inquiry
              </Button>
            </CardContent>
          </Card>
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
                title: '742 Evergreen Villa',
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
      </Main>
    </>
  )
}

export function RealEstateFilter() {
  const [city, setCity] = useState('all')
  const [maxPrice, setMaxPrice] = useState(2500000)
  const [minBeds, setMinBeds] = useState(1)
  const [types, setTypes] = useState<string[]>([])
  const [amenities, setAmenities] = useState<string[]>([])

  const filtered = useMemo(
    () =>
      PROPERTY_LISTINGS.filter((p) => {
        const matchCity = city === 'all' || p.city === city
        const matchPrice = p.price <= maxPrice
        const matchBeds = p.beds >= minBeds
        const matchType = types.length === 0 || types.includes(p.type)
        const matchAmenities =
          amenities.length === 0 ||
          amenities.every((a) => p.amenities.includes(a))
        return (
          matchCity && matchPrice && matchBeds && matchType && matchAmenities
        )
      }),
    [city, maxPrice, minBeds, types, amenities]
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Property Explorer'
          description='Faceted inventory search across cities, bedrooms, amenities, and ceiling valuation.'
        />

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='h-fit shadow-none lg:col-span-4'>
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
                {['Villa', 'Condo', 'House'].map((t) => (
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

              <div className='space-y-2'>
                <Label className='text-xs'>Amenities</Label>
                {['Pool', 'EV Charger', 'Gym', 'Terrace'].map((item) => (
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
            </CardContent>
          </Card>

          <div className='lg:col-span-8'>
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
                        <Link to='/dashboards/real-estate/detail'>View</Link>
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
