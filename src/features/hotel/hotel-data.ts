export const HOTEL_RESERVATION_CHANNELS = [
  { name: 'Direct Website', value: 44, fill: 'var(--chart-1)' },
  { name: 'Booking Partners', value: 32, fill: 'var(--chart-2)' },
  { name: 'Corporate Contracts', value: 16, fill: 'var(--chart-3)' },
  { name: 'Walk-in', value: 8, fill: 'var(--chart-4)' },
]

export const HOTEL_CAMPAIGN_SERIES: Record<
  'week' | 'month' | 'year',
  { label: string; campaign: number; leads: number }[]
> = {
  week: [
    { label: 'Mon', campaign: 4200, leads: 28 },
    { label: 'Tue', campaign: 5100, leads: 34 },
    { label: 'Wed', campaign: 4650, leads: 31 },
    { label: 'Thu', campaign: 5900, leads: 42 },
    { label: 'Fri', campaign: 6850, leads: 49 },
    { label: 'Sat', campaign: 7420, leads: 53 },
    { label: 'Sun', campaign: 6180, leads: 44 },
  ],
  month: [
    { label: 'Jul', campaign: 18400, leads: 124 },
    { label: 'Aug', campaign: 22900, leads: 158 },
    { label: 'Sep', campaign: 19600, leads: 136 },
    { label: 'Oct', campaign: 24200, leads: 171 },
    { label: 'Nov', campaign: 27800, leads: 194 },
    { label: 'Dec', campaign: 32400, leads: 226 },
  ],
  year: [
    { label: 'Q1', campaign: 52400, leads: 368 },
    { label: 'Q2', campaign: 68200, leads: 472 },
    { label: 'Q3', campaign: 74100, leads: 518 },
    { label: 'Q4', campaign: 89600, leads: 625 },
  ],
}

export const HOTEL_REVENUE_BY_PERIOD: Record<
  'D' | 'W' | 'M' | 'Y',
  { label: string; revenue: number; occupancy: number }[]
> = {
  D: [
    { label: '08:00', revenue: 4200, occupancy: 78 },
    { label: '12:00', revenue: 6900, occupancy: 84 },
    { label: '16:00', revenue: 9400, occupancy: 89 },
    { label: '20:00', revenue: 11200, occupancy: 92 },
  ],
  W: [
    { label: 'Mon', revenue: 18200, occupancy: 76 },
    { label: 'Wed', revenue: 24600, occupancy: 83 },
    { label: 'Fri', revenue: 34800, occupancy: 94 },
    { label: 'Sun', revenue: 29400, occupancy: 88 },
  ],
  M: [
    { label: 'Jul', revenue: 94200, occupancy: 79 },
    { label: 'Aug', revenue: 112400, occupancy: 85 },
    { label: 'Sep', revenue: 98800, occupancy: 81 },
    { label: 'Oct', revenue: 119600, occupancy: 86 },
    { label: 'Nov', revenue: 134000, occupancy: 89 },
    { label: 'Dec', revenue: 158900, occupancy: 94 },
  ],
  Y: [
    { label: '2023', revenue: 1120000, occupancy: 78 },
    { label: '2024', revenue: 1295000, occupancy: 82 },
    { label: '2025', revenue: 1418000, occupancy: 85 },
    { label: '2026', revenue: 1584000, occupancy: 88 },
  ],
}

export type HotelBookingRow = {
  id: string
  guest: string
  roomType:
    | 'Ocean Suite'
    | 'Deluxe King'
    | 'Junior Suite'
    | 'Courtyard Twin'
    | 'Penthouse'
  roomNumber: string
  checkIn: string
  checkOut: string
  nights: number
  total: number
  status: 'checked-in' | 'confirmed' | 'pending' | 'checked-out'
}

export const INITIAL_HOTEL_BOOKINGS: HotelBookingRow[] = [
  {
    id: 'HTL-901',
    guest: 'Amelia Chen',
    roomType: 'Ocean Suite',
    roomNumber: '402',
    checkIn: '2026-12-14',
    checkOut: '2026-12-18',
    nights: 4,
    total: 1480,
    status: 'checked-in',
  },
  {
    id: 'HTL-902',
    guest: 'Henrik Solberg',
    roomType: 'Deluxe King',
    roomNumber: '214',
    checkIn: '2026-12-15',
    checkOut: '2026-12-17',
    nights: 2,
    total: 520,
    status: 'confirmed',
  },
  {
    id: 'HTL-903',
    guest: 'Raka Pratama',
    roomType: 'Junior Suite',
    roomNumber: '305',
    checkIn: '2026-12-16',
    checkOut: '2026-12-19',
    nights: 3,
    total: 840,
    status: 'pending',
  },
  {
    id: 'HTL-904',
    guest: 'Sofia Almeida',
    roomType: 'Penthouse',
    roomNumber: '801',
    checkIn: '2026-12-15',
    checkOut: '2026-12-20',
    nights: 5,
    total: 2950,
    status: 'checked-in',
  },
  {
    id: 'HTL-905',
    guest: 'Jonas Park',
    roomType: 'Deluxe King',
    roomNumber: '208',
    checkIn: '2026-12-15',
    checkOut: '2026-12-18',
    nights: 3,
    total: 780,
    status: 'confirmed',
  },
  {
    id: 'HTL-906',
    guest: 'Nadia Kusuma',
    roomType: 'Ocean Suite',
    roomNumber: '410',
    checkIn: '2026-12-13',
    checkOut: '2026-12-15',
    nights: 2,
    total: 740,
    status: 'checked-out',
  },
  {
    id: 'HTL-907',
    guest: 'Darius Vance',
    roomType: 'Courtyard Twin',
    roomNumber: '112',
    checkIn: '2026-12-16',
    checkOut: '2026-12-18',
    nights: 2,
    total: 420,
    status: 'confirmed',
  },
  {
    id: 'HTL-908',
    guest: 'Maya Lin',
    roomType: 'Junior Suite',
    roomNumber: '312',
    checkIn: '2026-12-15',
    checkOut: '2026-12-17',
    nights: 2,
    total: 560,
    status: 'checked-in',
  },
  {
    id: 'HTL-909',
    guest: 'Marcus Delgado',
    roomType: 'Deluxe King',
    roomNumber: '219',
    checkIn: '2026-12-17',
    checkOut: '2026-12-21',
    nights: 4,
    total: 1040,
    status: 'pending',
  },
  {
    id: 'HTL-910',
    guest: 'Clara Vance',
    roomType: 'Courtyard Twin',
    roomNumber: '108',
    checkIn: '2026-12-14',
    checkOut: '2026-12-16',
    nights: 2,
    total: 420,
    status: 'checked-in',
  },
]

export const HOTEL_RECENT_ACTIVITIES = [
  {
    id: 'hact-1',
    title: 'Penthouse 801 early check-in completed',
    meta: 'Front Desk · Sofia Almeida · 14m ago',
  },
  {
    id: 'hact-2',
    title: 'Housekeeping cleared 12 Deluxe courtyard rooms',
    meta: 'Floor Ops · Wing B · 38m ago',
  },
  {
    id: 'hact-3',
    title: 'Corporate group block #GRP-42 confirmed (6 rooms)',
    meta: 'Sales Desk · Henrik Solberg · 1h ago',
  },
  {
    id: 'hact-4',
    title: 'Suite 402 spa welcome amenity delivered',
    meta: 'Concierge · Amelia Chen · 2h ago',
  },
]

export const HOTEL_ROOM_SLOTS = [
  {
    room: 'Room 1 · Garden King',
    slots: ['Available', 'Chen (Check-in)', 'Chen (Occupied)', 'Available'],
  },
  {
    room: 'Room 2 · Corner Loft',
    slots: ['Housekeeping', 'Available', 'Solberg (Reserved)', 'Solberg'],
  },
  {
    room: 'Room 3 · Ocean Terrace',
    slots: ['Occupied', 'Checkout 11:00', 'Turning', 'Booked'],
  },
  {
    room: 'Room 4 · Studio Twin',
    slots: ['Available', 'Available', 'Pratama (Pending)', 'Available'],
  },
  {
    room: 'Room 5 · Penthouse',
    slots: ['VIP Hold', 'VIP Hold', 'Almeida (Confirmed)', 'Almeida'],
  },
  {
    room: 'Room 6 · Executive 102',
    slots: ['Available', 'Park (Check-in)', 'Occupied', 'Occupied'],
  },
  {
    room: 'Room 7 · Courtyard 108',
    slots: ['Maintenance', 'Available', 'Available', 'Available'],
  },
]

export const SLOT_HOURS = ['09:00 AM', '12:00 PM', '03:00 PM', '06:00 PM']
