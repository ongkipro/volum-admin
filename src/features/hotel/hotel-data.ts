import { format, isValid, parseISO } from 'date-fns'

export const HOTEL_RESERVATION_SUMMARY = {
  total: 362,
  weeklySales: '$86,000',
  items: [
    {
      name: 'Confirmed',
      count: 180,
      percent: 50,
      fill: 'var(--foreground)',
      swatchClass: 'bg-foreground',
    },
    {
      name: 'Checked in',
      count: 120,
      percent: 33,
      fill: 'var(--muted-foreground)',
      swatchClass: 'bg-muted-foreground',
    },
    {
      name: 'Checked out',
      count: 62,
      percent: 17,
      fill: 'var(--border)',
      swatchClass: 'bg-border',
    },
  ],
}

export const HOTEL_CAMPAIGN_SERIES: Record<
  'week' | 'month' | 'year',
  {
    totalVisited: number
    totalBooked: number
    delta: string
    points: { label: string; visited: number; booked: number }[]
  }
> = {
  week: {
    totalVisited: 638,
    totalBooked: 290,
    delta: '+12%',
    points: [
      { label: 'Dec 10', visited: 112, booked: 48 },
      { label: 'Dec 11', visited: 96, booked: 41 },
      { label: 'Dec 12', visited: 118, booked: 54 },
      { label: 'Dec 13', visited: 104, booked: 47 },
      { label: 'Dec 14', visited: 98, booked: 45 },
      { label: 'Dec 15', visited: 110, booked: 55 },
    ],
  },
  month: {
    totalVisited: 2840,
    totalBooked: 1190,
    delta: '+14.8%',
    points: [
      { label: 'Jul', visited: 410, booked: 165 },
      { label: 'Aug', visited: 480, booked: 198 },
      { label: 'Sep', visited: 430, booked: 182 },
      { label: 'Oct', visited: 495, booked: 214 },
      { label: 'Nov', visited: 490, booked: 206 },
      { label: 'Dec', visited: 535, booked: 225 },
    ],
  },
  year: {
    totalVisited: 31400,
    totalBooked: 14250,
    delta: '+19.4%',
    points: [
      { label: 'Q1', visited: 6800, booked: 2940 },
      { label: 'Q2', visited: 7450, booked: 3320 },
      { label: 'Q3', visited: 8200, booked: 3780 },
      { label: 'Q4', visited: 8950, booked: 4210 },
    ],
  },
}

export const HOTEL_REVENUE_SERIES: Record<
  'week' | 'month' | 'year',
  {
    total: string
    delta: string
    points: { label: string; actual: number; projected: number }[]
  }
> = {
  week: {
    total: '$12,480.00',
    delta: '+16%',
    points: [
      { label: 'Sat', actual: 1320, projected: 920 },
      { label: 'Sun', actual: 1740, projected: 1060 },
      { label: 'Mon', actual: 1480, projected: 980 },
      { label: 'Tue', actual: 2180, projected: 1120 },
      { label: 'Wed', actual: 1560, projected: 940 },
      { label: 'Thu', actual: 2110, projected: 1080 },
      { label: 'Fri', actual: 1680, projected: 1010 },
    ],
  },
  month: {
    total: '$58,920.00',
    delta: '+11.4%',
    points: [
      { label: 'W1', actual: 12400, projected: 4200 },
      { label: 'W2', actual: 14800, projected: 4600 },
      { label: 'W3', actual: 13900, projected: 4100 },
      { label: 'W4', actual: 17820, projected: 4950 },
    ],
  },
  year: {
    total: '$668,726.00',
    delta: '+18.2%',
    points: [
      { label: 'Q1', actual: 142000, projected: 48000 },
      { label: 'Q2', actual: 164000, projected: 52000 },
      { label: 'Q3', actual: 176000, projected: 55000 },
      { label: 'Q4', actual: 186726, projected: 59000 },
    ],
  },
}

export const HOTEL_CHANNEL_SPLIT: Record<
  'D' | 'W' | 'M' | 'Y',
  {
    total: string
    delta: string
    online: number
    onlinePct: number
    offline: number
    offlinePct: number
  }
> = {
  D: {
    total: '684',
    delta: '+6.4%',
    online: 512,
    onlinePct: 75,
    offline: 172,
    offlinePct: 25,
  },
  W: {
    total: '4,820',
    delta: '+8.9%',
    online: 3470,
    onlinePct: 72,
    offline: 1350,
    offlinePct: 28,
  },
  M: {
    total: '20,395',
    delta: '+11.2%',
    online: 14839,
    onlinePct: 73,
    offline: 5556,
    offlinePct: 27,
  },
  Y: {
    total: '248,140',
    delta: '+15.6%',
    online: 183624,
    onlinePct: 74,
    offline: 64516,
    offlinePct: 26,
  },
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

export function formatHotelDate(isoDate: string): string {
  const parsed = parseISO(isoDate)
  return isValid(parsed) ? format(parsed, 'MMM d, yyyy') : isoDate
}

export const INITIAL_HOTEL_BOOKINGS: HotelBookingRow[] = [
  {
    id: 'HTL-901',
    guest: 'Amelia Chen',
    roomType: 'Ocean Suite',
    roomNumber: 'Room 402',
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
    roomNumber: 'Room 214',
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
    roomNumber: 'Room 305',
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
    roomNumber: 'Room 801',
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
    roomNumber: 'Room 208',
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
    roomNumber: 'Room 410',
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
    roomNumber: 'Room 112',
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
    roomNumber: 'Room 312',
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
    roomNumber: 'Room 219',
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
    roomNumber: 'Room 108',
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
    guest: 'Wade Warren',
    request: 'Room 402 · requested extra pillows and late check-out',
    timeAgo: '16 mins ago',
  },
  {
    id: 'hact-2',
    guest: 'Esther Howard',
    request: 'Room 801 · booked airport chauffeur transfer',
    timeAgo: '24 mins ago',
  },
  {
    id: 'hact-3',
    guest: 'Leslie Alexander',
    request: 'Room 305 · confirmed boardroom projector setup',
    timeAgo: '32 mins ago',
  },
  {
    id: 'hact-4',
    guest: 'Guy Hawkins',
    request: 'Room 214 · requested spa suite availability at 16:00',
    timeAgo: '48 mins ago',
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
