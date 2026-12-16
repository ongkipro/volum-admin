import { type StatusTone } from '@/components/dashboard/status-badge'

export type FleetStatus =
  | 'in-transit'
  | 'loading'
  | 'delayed'
  | 'parked'
  | 'maintenance'

export type FleetVehicle = {
  id: string
  unit: string
  driver: string
  route: string
  status: FleetStatus
  type: 'Semi Truck' | 'Electric Van' | 'Reefer'
  depot: 'North Hub' | 'Port East' | 'Metro South'
  eta: string
  progress: number
  plate: string
  licenseClass: string
  licenseExpiry: string
  complianceStatus: 'compliant' | 'due-soon' | 'overdue'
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
    progress: 72,
    plate: 'B 9104 VLM',
    licenseClass: 'Class A CDL',
    licenseExpiry: '2027-08-19',
    complianceStatus: 'compliant',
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
    progress: 86,
    plate: 'B 2208 EVL',
    licenseClass: 'Class C EV',
    licenseExpiry: '2027-05-04',
    complianceStatus: 'compliant',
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
    progress: 24,
    plate: 'B 4311 CLD',
    licenseClass: 'Class A HazMat',
    licenseExpiry: '2027-02-11',
    complianceStatus: 'due-soon',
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
    progress: 10,
    plate: 'B 8402 SCN',
    licenseClass: 'Class A CDL',
    licenseExpiry: '2026-12-28',
    complianceStatus: 'overdue',
    x: 520,
    y: 255,
  },
  {
    id: 'TRK-519',
    unit: 'Mercedes Actros · #519',
    driver: 'Raka Pratama',
    route: 'North Hub → West Toll Gate',
    status: 'delayed',
    type: 'Semi Truck',
    depot: 'North Hub',
    eta: '16:40 (+35m)',
    progress: 54,
    plate: 'B 7519 ACT',
    licenseClass: 'Class A CDL',
    licenseExpiry: '2027-11-30',
    complianceStatus: 'compliant',
    x: 315,
    y: 88,
  },
  {
    id: 'VAN-214',
    unit: 'Ford E-Transit · #214',
    driver: 'Clara Lind',
    route: 'CBD Depot Staging',
    status: 'parked',
    type: 'Electric Van',
    depot: 'North Hub',
    eta: 'Standby',
    progress: 100,
    plate: 'B 3214 EVF',
    licenseClass: 'Class C EV',
    licenseExpiry: '2028-01-15',
    complianceStatus: 'compliant',
    x: 470,
    y: 112,
  },
  {
    id: 'RFR-325',
    unit: 'Thermo King · #325',
    driver: 'Dewi Sartika',
    route: 'Port East → Bandung Cold',
    status: 'in-transit',
    type: 'Reefer',
    depot: 'Port East',
    eta: '15:55',
    progress: 64,
    plate: 'B 6325 THM',
    licenseClass: 'Class A Reefer',
    licenseExpiry: '2027-06-22',
    complianceStatus: 'compliant',
    x: 205,
    y: 195,
  },
  {
    id: 'VAN-231',
    unit: 'Rivian EDV · #231',
    driver: 'Noah Brooks',
    route: 'Metro South → Retail Park',
    status: 'delayed',
    type: 'Electric Van',
    depot: 'Metro South',
    eta: '15:25 (+18m)',
    progress: 48,
    plate: 'B 1231 EVR',
    licenseClass: 'Class C EV',
    licenseExpiry: '2027-04-09',
    complianceStatus: 'due-soon',
    x: 380,
    y: 230,
  },
  {
    id: 'TRK-608',
    unit: 'MAN TGX · #608',
    driver: 'Darius Chen',
    route: 'North Hub Dock 9',
    status: 'loading',
    type: 'Semi Truck',
    depot: 'North Hub',
    eta: '16:15',
    progress: 18,
    plate: 'B 5608 MAN',
    licenseClass: 'Class A CDL',
    licenseExpiry: '2027-09-14',
    complianceStatus: 'compliant',
    x: 270,
    y: 155,
  },
  {
    id: 'VAN-245',
    unit: 'BrightDrop Zevo · #245',
    driver: 'Elena Rostova',
    route: 'Metro South Charger #2',
    status: 'parked',
    type: 'Electric Van',
    depot: 'Metro South',
    eta: 'Standby',
    progress: 100,
    plate: 'B 9245 ZVO',
    licenseClass: 'Class C EV',
    licenseExpiry: '2027-12-03',
    complianceStatus: 'compliant',
    x: 545,
    y: 190,
  },
]

export const DELIVERIES_SERIES_BY_PERIOD: Record<
  '7d' | '14d',
  { day: string; completed: number; delayed: number }[]
> = {
  '7d': [
    { day: 'Mon', completed: 412, delayed: 14 },
    { day: 'Tue', completed: 448, delayed: 9 },
    { day: 'Wed', completed: 432, delayed: 12 },
    { day: 'Thu', completed: 486, delayed: 8 },
    { day: 'Fri', completed: 519, delayed: 11 },
    { day: 'Sat', completed: 384, delayed: 7 },
    { day: 'Sun', completed: 346, delayed: 5 },
  ],
  '14d': [
    { day: 'D1', completed: 390, delayed: 15 },
    { day: 'D3', completed: 422, delayed: 11 },
    { day: 'D5', completed: 448, delayed: 13 },
    { day: 'D7', completed: 465, delayed: 9 },
    { day: 'D9', completed: 478, delayed: 10 },
    { day: 'D11', completed: 498, delayed: 8 },
    { day: 'D14', completed: 519, delayed: 11 },
  ],
}

export const ZONE_ONTIME = [
  { label: 'Metro Core', valueLabel: '98.2%', percent: 98 },
  { label: 'Port Corridor', valueLabel: '95.4%', percent: 95 },
  { label: 'North Industrial', valueLabel: '93.8%', percent: 94 },
  { label: 'Outer Ring', valueLabel: '89.1%', percent: 89 },
]

export type ShipmentStatus =
  | 'in-transit'
  | 'out-for-delivery'
  | 'exceptions'
  | 'scheduled'
  | 'delivered'

export type ShipmentRecord = {
  id: string
  origin: string
  destination: string
  carrier: string
  eta: string
  status: ShipmentStatus
  weightKg: number
  customer: string
  notes: string
  checkpoints: { time: string; location: string; detail: string }[]
}

export const INITIAL_SHIPMENTS: ShipmentRecord[] = [
  {
    id: 'SHP-8810',
    origin: 'Port East',
    destination: 'Jakarta Selatan',
    carrier: 'Volum Express',
    eta: 'Today · 14:20',
    status: 'in-transit',
    weightKg: 1420,
    customer: 'Nusa Retail Group',
    notes: 'Priority palletized electronics',
    checkpoints: [
      { time: '09:10', location: 'Port East', detail: 'Manifest sealed' },
      { time: '12:05', location: 'Tol Dalam Kota', detail: 'Cleared gate #4' },
    ],
  },
  {
    id: 'SHP-8811',
    origin: 'North Hub',
    destination: 'Bandung Central',
    carrier: 'ColdChain Reefer',
    eta: 'Delivered · 11:05',
    status: 'delivered',
    weightKg: 860,
    customer: 'Ciputra Fresh',
    notes: 'Maintained at 2.4°C throughout corridor',
    checkpoints: [
      { time: '06:30', location: 'North Hub', detail: 'Pre-cooled load' },
      { time: '11:05', location: 'Bandung', detail: 'POD signed by receiver' },
    ],
  },
  {
    id: 'SHP-8812',
    origin: 'Metro South',
    destination: 'Surabaya Pier',
    carrier: 'Pacific Freight',
    eta: 'Delayed · +2h',
    status: 'exceptions',
    weightKg: 2140,
    customer: 'Tanjung Perak Logistics',
    notes: 'Toll diversion near Cikarang junction',
    checkpoints: [
      { time: '07:15', location: 'Metro South', detail: 'Departed bay 6' },
      {
        time: '13:00',
        location: 'Cikarang',
        detail: 'Weather diversion logged',
      },
    ],
  },
  {
    id: 'SHP-8813',
    origin: 'North Hub',
    destination: 'CBD Senayan',
    carrier: 'Rivian Fleet',
    eta: 'Today · 13:45',
    status: 'out-for-delivery',
    weightKg: 540,
    customer: 'Asteria Studio',
    notes: 'Last-mile EV curb drop',
    checkpoints: [
      { time: '10:00', location: 'North Hub', detail: 'Loaded onto #208' },
      { time: '13:10', location: 'Sudirman', detail: '2 stops away' },
    ],
  },
  {
    id: 'SHP-8814',
    origin: 'Port East',
    destination: 'Tangerang West',
    carrier: 'Volum Express',
    eta: 'Tomorrow · 09:00',
    status: 'scheduled',
    weightKg: 1780,
    customer: 'Bumi Hardware',
    notes: 'Forklift dock requested on arrival',
    checkpoints: [
      { time: '12:40', location: 'Port East', detail: 'Waybill confirmed' },
    ],
  },
  {
    id: 'SHP-8815',
    origin: 'Metro South',
    destination: 'Depok Hub',
    carrier: 'Volum Express',
    eta: 'Today · 15:50',
    status: 'out-for-delivery',
    weightKg: 490,
    customer: 'Mekar Pharmacy',
    notes: 'Signature required from clinical lead',
    checkpoints: [
      { time: '11:20', location: 'Metro South', detail: 'Out for local route' },
    ],
  },
  {
    id: 'SHP-8816',
    origin: 'Port East',
    destination: 'Bekasi Industrial',
    carrier: 'ColdChain Reefer',
    eta: 'Today · 16:30',
    status: 'in-transit',
    weightKg: 1920,
    customer: 'Prima Cold Storage',
    notes: 'Dual temperature bay #1',
    checkpoints: [
      { time: '10:45', location: 'Port East', detail: 'Customs cleared' },
    ],
  },
  {
    id: 'SHP-8817',
    origin: 'North Hub',
    destination: 'Bogor Depot',
    carrier: 'Pacific Freight',
    eta: 'Delivered · 09:40',
    status: 'delivered',
    weightKg: 1120,
    customer: 'Sentul Living',
    notes: 'All 18 crates intact',
    checkpoints: [
      { time: '09:40', location: 'Bogor Depot', detail: 'Completed drop' },
    ],
  },
  {
    id: 'SHP-8818',
    origin: 'Metro South',
    destination: 'Semarang Port',
    carrier: 'Pacific Freight',
    eta: 'Hold · Weighbridge',
    status: 'exceptions',
    weightKg: 2650,
    customer: 'Java Marine Supply',
    notes: 'Axle re-balance check pending at km 82',
    checkpoints: [
      { time: '08:00', location: 'Metro South', detail: 'Dispatched' },
      { time: '12:50', location: 'Subang', detail: 'Inspection hold' },
    ],
  },
  {
    id: 'SHP-8819',
    origin: 'Port East',
    destination: 'Karawang Park',
    carrier: 'Volum Express',
    eta: 'Today · 17:15',
    status: 'in-transit',
    weightKg: 1340,
    customer: 'Kencana Auto',
    notes: 'JIT assembly component crates',
    checkpoints: [
      { time: '11:50', location: 'Port East', detail: 'Entered corridor B' },
    ],
  },
  {
    id: 'SHP-8820',
    origin: 'North Hub',
    destination: 'Pantai Indah',
    carrier: 'Rivian Fleet',
    eta: 'Tomorrow · 10:30',
    status: 'scheduled',
    weightKg: 620,
    customer: 'Aurora Galleries',
    notes: 'White-glove fragile packaging',
    checkpoints: [
      { time: '13:15', location: 'North Hub', detail: 'Staged at Bay 3' },
    ],
  },
  {
    id: 'SHP-8821',
    origin: 'Metro South',
    destination: 'Cibubur Terrace',
    carrier: 'Volum Express',
    eta: 'Today · 14:55',
    status: 'in-transit',
    weightKg: 780,
    customer: 'Metro Grocery',
    notes: 'Standard tail-lift truck assigned',
    checkpoints: [
      {
        time: '12:20',
        location: 'Metro South',
        detail: 'En route on Tol Jagorawi',
      },
    ],
  },
]

export type DockAppointmentRecord = {
  id: string
  date: string
  time: string
  shipmentId: string
  facility: string
  type: 'Inbound' | 'Outbound' | 'Cross-dock'
  carrier: string
  status: 'checked-in' | 'scheduled' | 'completed'
}

export const INITIAL_DOCK_APPOINTMENTS: DockAppointmentRecord[] = [
  {
    id: 'APT-01',
    date: '2026-12-15',
    time: '08:00 AM',
    shipmentId: 'SHP-8810',
    facility: 'Bay A1 · Port East',
    type: 'Inbound',
    carrier: 'Volum Express',
    status: 'checked-in',
  },
  {
    id: 'APT-02',
    date: '2026-12-15',
    time: '10:00 AM',
    shipmentId: 'SHP-8812',
    facility: 'Bay B4 · Metro South',
    type: 'Outbound',
    carrier: 'Pacific Freight',
    status: 'scheduled',
  },
  {
    id: 'APT-03',
    date: '2026-12-15',
    time: '12:00 PM',
    shipmentId: 'SHP-8816',
    facility: 'Cold Bay 4 · Port East',
    type: 'Cross-dock',
    carrier: 'ColdChain Reefer',
    status: 'scheduled',
  },
  {
    id: 'APT-04',
    date: '2026-12-15',
    time: '02:00 PM',
    shipmentId: 'SHP-8813',
    facility: 'Bay N2 · North Hub',
    type: 'Outbound',
    carrier: 'Rivian Fleet',
    status: 'scheduled',
  },
  {
    id: 'APT-05',
    date: '2026-12-16',
    time: '08:00 AM',
    shipmentId: 'SHP-8814',
    facility: 'Bay A3 · Port East',
    type: 'Inbound',
    carrier: 'Volum Express',
    status: 'scheduled',
  },
  {
    id: 'APT-06',
    date: '2026-12-16',
    time: '10:00 AM',
    shipmentId: 'SHP-8820',
    facility: 'Bay N1 · North Hub',
    type: 'Outbound',
    carrier: 'Rivian Fleet',
    status: 'scheduled',
  },
  {
    id: 'APT-07',
    date: '2026-12-14',
    time: '02:00 PM',
    shipmentId: 'SHP-8811',
    facility: 'Cold Bay 2 · North Hub',
    type: 'Outbound',
    carrier: 'ColdChain Reefer',
    status: 'completed',
  },
  {
    id: 'APT-08',
    date: '2026-12-14',
    time: '04:00 PM',
    shipmentId: 'SHP-8817',
    facility: 'Bay M3 · Metro South',
    type: 'Inbound',
    carrier: 'Pacific Freight',
    status: 'completed',
  },
]

export type MaintenanceRecord = {
  id: string
  vehicleId: string
  unit: string
  item: string
  dueDate: string
  status: 'due-soon' | 'overdue' | 'in-renewal' | 'compliant'
}

export const INITIAL_MAINTENANCE_COMPLIANCE: MaintenanceRecord[] = [
  {
    id: 'MNT-101',
    vehicleId: 'TRK-402',
    unit: 'Scania R500 · #402',
    item: 'Heavy DOT Brake & Axle Recertification',
    dueDate: '2026-12-18',
    status: 'overdue',
  },
  {
    id: 'MNT-102',
    vehicleId: 'RFR-311',
    unit: 'ColdChain · #311',
    item: 'Cryo Compressor Calibration & HazMat Permit',
    dueDate: '2026-12-22',
    status: 'due-soon',
  },
  {
    id: 'MNT-103',
    vehicleId: 'VAN-231',
    unit: 'Rivian EDV · #231',
    item: 'HV Battery Thermal Loop Inspection',
    dueDate: '2026-12-29',
    status: 'due-soon',
  },
  {
    id: 'MNT-104',
    vehicleId: 'TRK-104',
    unit: 'Volvo FH16 · #104',
    item: 'Annual Commercial Roadworthiness',
    dueDate: '2027-02-10',
    status: 'compliant',
  },
]

export const DOCK_TIME_SLOTS = [
  '08:00 AM',
  '10:00 AM',
  '12:00 PM',
  '02:00 PM',
  '04:00 PM',
]

export function getFleetStatusTone(status: FleetVehicle['status']): StatusTone {
  if (status === 'in-transit') return 'success'
  if (status === 'loading') return 'processing'
  if (status === 'delayed') return 'failed'
  if (status === 'parked') return 'neutral'
  return 'warning'
}
