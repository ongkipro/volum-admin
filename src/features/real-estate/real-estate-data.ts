export const REAL_ESTATE_PERF_SERIES = [
  { month: 'Jul', sales: 3200000, rentals: 185000 },
  { month: 'Aug', sales: 3850000, rentals: 198000 },
  { month: 'Sep', sales: 3420000, rentals: 210000 },
  { month: 'Oct', sales: 4190000, rentals: 224000 },
  { month: 'Nov', sales: 4680000, rentals: 241000 },
  { month: 'Dec', sales: 5120000, rentals: 268000 },
]

export const REAL_ESTATE_ANALYTICS_PIE = [
  { name: 'Single Family', value: 48, fill: 'var(--chart-1)' },
  { name: 'Condominiums', value: 29, fill: 'var(--chart-2)' },
  { name: 'Commercial', value: 15, fill: 'var(--chart-3)' },
  { name: 'Villas', value: 8, fill: 'var(--chart-4)' },
]

export const PROPERTY_LISTINGS = [
  {
    id: 'prop-1',
    title: '742 Evergreen Villa',
    city: 'San Francisco',
    type: 'Villa',
    price: 2450000,
    beds: 4,
    baths: 3,
    sqft: 3180,
    amenities: ['Pool', 'EV Charger', 'Smart Lock'],
    status: 'active' as const,
    agent: 'Nadia Kusuma',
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
    status: 'pending' as const,
    agent: 'Toby Belhome',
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
    amenities: ['Pool', 'Solar', 'Garden'],
    status: 'active' as const,
    agent: 'Nadia Kusuma',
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
    amenities: ['EV Charger', 'Pool'],
    status: 'active' as const,
    agent: 'Sofia Almeida',
  },
]

export const PROPERTY_VALUATION_HISTORY = [
  { year: '2022', estimate: 1980000 },
  { year: '2023', estimate: 2110000 },
  { year: '2024', estimate: 2240000 },
  { year: '2025', estimate: 2350000 },
  { year: '2026', estimate: 2450000 },
]
