export const REAL_ESTATE_PERF_BY_PERIOD: Record<
  'W' | 'M' | 'Y',
  { label: string; sales: number; rentals: number }[]
> = {
  W: [
    { label: 'Mon', sales: 840000, rentals: 42000 },
    { label: 'Tue', sales: 1120000, rentals: 51000 },
    { label: 'Wed', sales: 960000, rentals: 46000 },
    { label: 'Thu', sales: 1380000, rentals: 58000 },
    { label: 'Fri', sales: 1640000, rentals: 64000 },
  ],
  M: [
    { label: 'Jul', sales: 3200000, rentals: 185000 },
    { label: 'Aug', sales: 3850000, rentals: 198000 },
    { label: 'Sep', sales: 3420000, rentals: 210000 },
    { label: 'Oct', sales: 4190000, rentals: 224000 },
    { label: 'Nov', sales: 4680000, rentals: 241000 },
    { label: 'Dec', sales: 5120000, rentals: 268000 },
  ],
  Y: [
    { label: '2023', sales: 34800000, rentals: 1920000 },
    { label: '2024', sales: 41200000, rentals: 2240000 },
    { label: '2025', sales: 46900000, rentals: 2560000 },
    { label: '2026', sales: 52400000, rentals: 2890000 },
  ],
}

export const REAL_ESTATE_ANALYTICS_PIE = [
  { name: 'Single Family', value: 44, fill: 'var(--chart-1)' },
  { name: 'Condominiums', value: 28, fill: 'var(--chart-2)' },
  { name: 'Commercial', value: 16, fill: 'var(--chart-3)' },
  { name: 'Villas', value: 12, fill: 'var(--chart-4)' },
]

export type PropertyListing = {
  id: string
  title: string
  city: string
  type: 'Villa' | 'Condo' | 'House' | 'Apartment' | 'Office' | 'Commercial'
  price: number
  beds: number
  baths: number
  sqft: number
  amenities: string[]
  status: 'active' | 'pending'
  agent: string
  agentTitle: string
  agentLicense: string
  yearBuilt: number
  estRent: number
  zestimate: number
  salesRange: [number, number]
  description: string
  highlights: string[]
  coords: { x: number; y: number }
  history: { year: string; date: string; event: string; price: number }[]
}

export const PROPERTY_LISTINGS: PropertyListing[] = [
  {
    id: 'prop-1',
    title: '742 Evergreen Villa',
    city: 'San Francisco',
    type: 'Villa',
    price: 2450000,
    beds: 4,
    baths: 3,
    sqft: 3180,
    amenities: ['Pool', 'EV Charger', 'Smart Lock', 'Solar'],
    status: 'active',
    agent: 'Nadia Kusuma',
    agentTitle: 'Senior Luxury Broker',
    agentLicense: '#019482',
    yearBuilt: 2021,
    estRent: 9400,
    zestimate: 2495000,
    salesRange: [2320000, 2610000],
    description:
      'Architectural hilltop villa featuring floor-to-ceiling cedar glazing, heated saltwater lap pool, dual EV fast chargers, and automated solar storage with bay views.',
    highlights: [
      'Private infinity saltwater pool & cedar deck',
      '14kW rooftop solar + dual Powerwall storage',
      'Chef kitchen with Wolf 48" range & wine cellar',
    ],
    coords: { x: 160, y: 120 },
    history: [
      {
        year: '2026',
        date: '2026-11-18',
        event: 'Listed for Sale',
        price: 2450000,
      },
      {
        year: '2025',
        date: '2025-07-04',
        event: 'Appraisal Update',
        price: 2350000,
      },
      {
        year: '2024',
        date: '2024-03-19',
        event: 'Renovation Permit',
        price: 2240000,
      },
    ],
  },
  {
    id: 'prop-2',
    title: 'The Mercer Penthouse 12A',
    city: 'New York',
    type: 'Condo',
    price: 1890000,
    beds: 3,
    baths: 2,
    sqft: 2120,
    amenities: ['Concierge', 'Gym', 'Terrace'],
    status: 'pending',
    agent: 'Toby Belhome',
    agentTitle: 'Manhattan Penthouse Specialist',
    agentLicense: '#044219',
    yearBuilt: 2019,
    estRent: 8100,
    zestimate: 1925000,
    salesRange: [1790000, 1980000],
    description:
      'Full-floor SoHo residence with private keyed elevator, wrap-around limestone terrace, 24/7 attended lobby, and private resident fitness suite.',
    highlights: [
      '900 sqft wrap-around landscaped limestone terrace',
      'Direct keyed elevator foyer & concierge desk',
      'Sound-insulated triple-pane acoustic windows',
    ],
    coords: { x: 430, y: 95 },
    history: [
      {
        year: '2026',
        date: '2026-12-02',
        event: 'Offer Accepted (Pending)',
        price: 1890000,
      },
      {
        year: '2025',
        date: '2025-09-12',
        event: 'Assessed Value',
        price: 1810000,
      },
      {
        year: '2024',
        date: '2024-05-01',
        event: 'Interior Refresh',
        price: 1740000,
      },
    ],
  },
  {
    id: 'prop-3',
    title: 'Senopati Corner Residence',
    city: 'Jakarta',
    type: 'House',
    price: 920000,
    beds: 4,
    baths: 4,
    sqft: 2840,
    amenities: ['Pool', 'Solar', 'Garden', 'Smart Lock'],
    status: 'active',
    agent: 'Nadia Kusuma',
    agentTitle: 'Senior Luxury Broker',
    agentLicense: '#019482',
    yearBuilt: 2022,
    estRent: 4600,
    zestimate: 948000,
    salesRange: [880000, 985000],
    description:
      'Tropical modern corner residence steps from SCBD dining, offering double-height courtyard breeze-ways, shaded plunge pool, and smart perimeter security.',
    highlights: [
      'Double-height teak courtyard & koi pond',
      'Corner dual-frontage lot with 3-car covered carport',
      'Dedicated guest pavilion & staff quarters',
    ],
    coords: { x: 265, y: 215 },
    history: [
      {
        year: '2026',
        date: '2026-11-28',
        event: 'Listed for Sale',
        price: 920000,
      },
      {
        year: '2025',
        date: '2025-04-15',
        event: 'Tax Valuation',
        price: 875000,
      },
    ],
  },
  {
    id: 'prop-4',
    title: 'Austin Hillside Modern',
    city: 'Austin',
    type: 'House',
    price: 1240000,
    beds: 3,
    baths: 3,
    sqft: 2490,
    amenities: ['EV Charger', 'Pool', 'Terrace'],
    status: 'active',
    agent: 'Sofia Almeida',
    agentTitle: 'Hill Country Director',
    agentLicense: '#081244',
    yearBuilt: 2023,
    estRent: 5300,
    zestimate: 1270000,
    salesRange: [1180000, 1310000],
    description:
      'Westlake limestone and steel home overlooking greenbelt canyon trails, fitted with commercial-grade UV filtration, heated plunge pool, and shaded outdoor kitchen.',
    highlights: [
      'Direct greenbelt trail access & sunset canyon deck',
      'Level-2 80A EV charger in insulated 2-car garage',
      'Smart multi-zone HVAC with ERV fresh-air exchange',
    ],
    coords: { x: 350, y: 185 },
    history: [
      {
        year: '2026',
        date: '2026-12-01',
        event: 'Price Improvement',
        price: 1240000,
      },
      {
        year: '2025',
        date: '2025-10-10',
        event: 'Initial Listing',
        price: 1295000,
      },
    ],
  },
  {
    id: 'prop-5',
    title: 'The Somerset Parkview 8B',
    city: 'Singapore',
    type: 'Apartment',
    price: 1580000,
    beds: 3,
    baths: 2,
    sqft: 1890,
    amenities: ['Concierge', 'Gym', 'Pool', 'Smart Lock'],
    status: 'active',
    agent: 'Jonas Park',
    agentTitle: 'APAC Residential Lead',
    agentLicense: '#066310',
    yearBuilt: 2024,
    estRent: 6800,
    zestimate: 1615000,
    salesRange: [1520000, 1690000],
    description:
      'Orchard-adjacent smart apartment with unobstructed canopy views, lap pool club level, and biometric concierge lobby access.',
    highlights: [
      'Private balcony overlooking Somerset Botanical Trail',
      'Acoustic glazing with motorized blackout shades',
      'Resident sky gym & 50m infinity lap pool',
    ],
    coords: { x: 495, y: 205 },
    history: [
      {
        year: '2026',
        date: '2026-12-06',
        event: 'Listed for Sale',
        price: 1580000,
      },
      {
        year: '2025',
        date: '2025-08-22',
        event: 'Developer Handover',
        price: 1490000,
      },
    ],
  },
  {
    id: 'prop-6',
    title: 'Sudirman Flagship Studio Hub',
    city: 'Jakarta',
    type: 'Office',
    price: 1120000,
    beds: 1,
    baths: 2,
    sqft: 3420,
    amenities: ['Concierge', 'EV Charger', 'Smart Lock'],
    status: 'active',
    agent: 'Toby Belhome',
    agentTitle: 'Commercial Advisory Lead',
    agentLicense: '#044219',
    yearBuilt: 2022,
    estRent: 6200,
    zestimate: 1145000,
    salesRange: [1060000, 1190000],
    description:
      'Turnkey creative headquarters with dual fiber drops, acoustic podcast booth, 24-seat glass boardroom, and executive underground parking.',
    highlights: [
      'Turnkey 3,420 sqft Grade-A open floorplate',
      'Dual redundant dark-fiber building risers',
      'Reserved executive EV charging bays',
    ],
    coords: { x: 215, y: 150 },
    history: [
      {
        year: '2026',
        date: '2026-11-12',
        event: 'Listed for Sale',
        price: 1120000,
      },
      {
        year: '2025',
        date: '2025-05-30',
        event: 'Lease Renewal Benchmark',
        price: 1080000,
      },
    ],
  },
  {
    id: 'prop-7',
    title: 'Pacific Heights Terrace Loft',
    city: 'San Francisco',
    type: 'Condo',
    price: 1690000,
    beds: 2,
    baths: 2,
    sqft: 1760,
    amenities: ['Terrace', 'Gym', 'EV Charger'],
    status: 'pending',
    agent: 'Sofia Almeida',
    agentTitle: 'Hill Country Director',
    agentLicense: '#081244',
    yearBuilt: 2020,
    estRent: 7200,
    zestimate: 1720000,
    salesRange: [1620000, 1785000],
    description:
      'Sun-drenched southern exposure loft near Fillmore cafes, complete with south-facing deck and deeded EV garage stall.',
    highlights: [
      'Golden Gate silhouette view from roof terrace',
      'Custom white oak millwork & radiant heated floors',
    ],
    coords: { x: 120, y: 88 },
    history: [
      {
        year: '2026',
        date: '2026-12-09',
        event: 'In Escrow (Pending)',
        price: 1690000,
      },
      {
        year: '2025',
        date: '2025-02-14',
        event: 'Annual Appraisal',
        price: 1640000,
      },
    ],
  },
  {
    id: 'prop-8',
    title: 'Menteng Heritage Courtyard',
    city: 'Jakarta',
    type: 'Villa',
    price: 2180000,
    beds: 5,
    baths: 4,
    sqft: 4650,
    amenities: ['Pool', 'Garden', 'Solar', 'Concierge'],
    status: 'active',
    agent: 'Nadia Kusuma',
    agentTitle: 'Senior Luxury Broker',
    agentLicense: '#019482',
    yearBuilt: 2018,
    estRent: 9800,
    zestimate: 2210000,
    salesRange: [2080000, 2340000],
    description:
      'Restored diplomatic compound in leafy Menteng featuring heritage terrazzo galleries, mature frangipani gardens, and private lap pool.',
    highlights: [
      '4,650 sqft interior on gated diplomatic block',
      'Backup quiet natural-gas generator + solar bank',
    ],
    coords: { x: 300, y: 245 },
    history: [
      {
        year: '2026',
        date: '2026-11-24',
        event: 'Listed for Sale',
        price: 2180000,
      },
      {
        year: '2024',
        date: '2024-06-11',
        event: 'Garden Pavilion Added',
        price: 2040000,
      },
    ],
  },
  {
    id: 'prop-9',
    title: 'Congress Avenue Retail Gallery',
    city: 'Austin',
    type: 'Commercial',
    price: 2350000,
    beds: 1,
    baths: 3,
    sqft: 5120,
    amenities: ['Concierge', 'Terrace', 'Smart Lock'],
    status: 'active',
    agent: 'Jonas Park',
    agentTitle: 'APAC Residential Lead',
    agentLicense: '#066310',
    yearBuilt: 2021,
    estRent: 11400,
    zestimate: 2410000,
    salesRange: [2240000, 2490000],
    description:
      'Mixed-use flagship storefront with double-height showroom glass and upper-level hospitality terrace on prime South Congress corridor.',
    highlights: [
      '48ft retail frontage on South Congress',
      'Private upstairs rooftop client lounge',
    ],
    coords: { x: 395, y: 235 },
    history: [
      {
        year: '2026',
        date: '2026-11-30',
        event: 'Listed for Sale',
        price: 2350000,
      },
      {
        year: '2025',
        date: '2025-11-01',
        event: 'Cap Rate Appraisal',
        price: 2290000,
      },
    ],
  },
]

export const PROPERTY_VALUATION_HISTORY = [
  { year: '2022', estimate: 1980000 },
  { year: '2023', estimate: 2110000 },
  { year: '2024', estimate: 2240000 },
  { year: '2025', estimate: 2350000 },
  { year: '2026', estimate: 2450000 },
]

export const REAL_ESTATE_LEADS = [
  {
    id: 'lead-1',
    name: 'Darius Vance',
    property: '742 Evergreen Villa',
    propertyId: 'prop-1',
    status: 'schedule' as const,
    date: '2026-12-15',
    time: '10:30 AM',
    budget: '$2.5M',
  },
  {
    id: 'lead-2',
    name: 'Maya Lin',
    property: 'The Mercer Penthouse 12A',
    propertyId: 'prop-2',
    status: 'assigned' as const,
    date: '2026-12-15',
    time: '02:00 PM',
    budget: '$1.95M',
  },
  {
    id: 'lead-3',
    name: 'Raka Pratama',
    property: 'Senopati Corner Residence',
    propertyId: 'prop-3',
    status: 'schedule' as const,
    date: '2026-12-16',
    time: '11:00 AM',
    budget: '$950K',
  },
  {
    id: 'lead-4',
    name: 'Clara Lind',
    property: 'Austin Hillside Modern',
    propertyId: 'prop-4',
    status: 'assigned' as const,
    date: '2026-12-16',
    time: '03:30 PM',
    budget: '$1.3M',
  },
]

export const REAL_ESTATE_DEALS = [
  {
    id: 'deal-1',
    title: 'The Mercer Penthouse 12A Escrow',
    buyer: 'Maya Lin Holdings',
    stage: 'Financing Cleared',
    value: '$1,890,000',
    progress: 82,
  },
  {
    id: 'deal-2',
    title: 'Pacific Heights Terrace Loft',
    buyer: 'S. Nakamura Trust',
    stage: 'Inspection Contingency',
    value: '$1,690,000',
    progress: 64,
  },
  {
    id: 'deal-3',
    title: 'Austin Hillside Modern Lease-to-Own',
    buyer: 'Alden & Partners',
    stage: 'Underwriting Review',
    value: '$1,240,000',
    progress: 45,
  },
]
