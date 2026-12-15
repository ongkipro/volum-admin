export const HOTEL_RESERVATION_CHANNELS = [
  { name: 'Direct Website', value: 44, fill: 'var(--chart-1)' },
  { name: 'Booking Partners', value: 32, fill: 'var(--chart-2)' },
  { name: 'Corporate Contracts', value: 16, fill: 'var(--chart-3)' },
  { name: 'Walk-in', value: 8, fill: 'var(--chart-4)' },
]

export const HOTEL_REVENUE_SERIES = [
  { month: 'Jul', revenue: 94200, campaign: 18400 },
  { month: 'Aug', revenue: 112400, campaign: 22900 },
  { month: 'Sep', revenue: 98800, campaign: 19600 },
  { month: 'Oct', revenue: 119600, campaign: 24200 },
  { month: 'Nov', revenue: 134000, campaign: 27800 },
  { month: 'Dec', revenue: 158900, campaign: 32400 },
]

export const INITIAL_HOTEL_BOOKINGS = [
  {
    id: 'HTL-901',
    guest: 'Amelia Chen',
    room: 'Suite 402 · Ocean Terrace',
    checkIn: '2026-12-14',
    nights: 4,
    total: 1480,
    status: 'checked-in' as const,
  },
  {
    id: 'HTL-902',
    guest: 'Henrik Solberg',
    room: 'Deluxe 214 · King Courtyard',
    checkIn: '2026-12-15',
    nights: 2,
    total: 520,
    status: 'confirmed' as const,
  },
  {
    id: 'HTL-903',
    guest: 'Raka Pratama',
    room: 'Junior Suite 305',
    checkIn: '2026-12-16',
    nights: 3,
    total: 840,
    status: 'pending' as const,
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
