export type FleetVehicle = {
  id: string
  unit: string
  driver: string
  route: string
  status: 'in-transit' | 'loading' | 'maintenance'
  type: 'Semi Truck' | 'Electric Van' | 'Reefer'
  depot: 'North Hub' | 'Port East' | 'Metro South'
  eta: string
  x: number
  y: number
}

export const INITIAL_FLEET: FleetVehicle[] = [
  {
    id: 'TRK-104',
    unit: 'Volvo FH16 · #104',
    driver: 'Andi Wijanarko',
    route: 'Port East → Metro South',
    status: 'in-transit',
    type: 'Semi Truck',
    depot: 'Port East',
    eta: '14:20',
    x: 240,
    y: 120,
  },
  {
    id: 'VAN-208',
    unit: 'Rivian EDV · #208',
    driver: 'Sofia Almeida',
    route: 'North Hub → CBD Drop',
    status: 'in-transit',
    type: 'Electric Van',
    depot: 'North Hub',
    eta: '13:45',
    x: 420,
    y: 165,
  },
  {
    id: 'RFR-311',
    unit: 'ColdChain · #311',
    driver: 'Jonas Park',
    route: 'Port East Cold Bay 4',
    status: 'loading',
    type: 'Reefer',
    depot: 'Port East',
    eta: '15:10',
    x: 145,
    y: 235,
  },
  {
    id: 'TRK-402',
    unit: 'Scania R500 · #402',
    driver: 'Marcus Delgado',
    route: 'Metro South Service Bay',
    status: 'maintenance',
    type: 'Semi Truck',
    depot: 'Metro South',
    eta: 'Tomorrow',
    x: 520,
    y: 255,
  },
]

export const DELIVERIES_SERIES = [
  { day: 'Mon', completed: 412, delayed: 14 },
  { day: 'Tue', completed: 448, delayed: 9 },
  { day: 'Wed', completed: 432, delayed: 12 },
  { day: 'Thu', completed: 486, delayed: 8 },
  { day: 'Fri', completed: 519, delayed: 11 },
]

export const ZONE_ONTIME = [
  { label: 'Metro Core', valueLabel: '98.2%', percent: 98 },
  { label: 'Port Corridor', valueLabel: '95.4%', percent: 95 },
  { label: 'North Industrial', valueLabel: '93.8%', percent: 94 },
  { label: 'Outer Ring', valueLabel: '89.1%', percent: 89 },
]

export const INITIAL_SHIPMENTS = [
  {
    id: 'SHP-8810',
    origin: 'Port East',
    destination: 'Jakarta Selatan',
    carrier: 'Volum Express',
    status: 'in-transit' as const,
    weightKg: 1420,
  },
  {
    id: 'SHP-8811',
    origin: 'North Hub',
    destination: 'Bandung Central',
    carrier: 'ColdChain Reefer',
    status: 'delivered' as const,
    weightKg: 860,
  },
  {
    id: 'SHP-8812',
    origin: 'Metro South',
    destination: 'Surabaya Pier',
    carrier: 'Pacific Freight',
    status: 'delayed' as const,
    weightKg: 2140,
  },
]

export const DOCK_TIME_SLOTS = [
  '08:00 AM',
  '10:00 AM',
  '12:00 PM',
  '02:00 PM',
  '04:00 PM',
]
