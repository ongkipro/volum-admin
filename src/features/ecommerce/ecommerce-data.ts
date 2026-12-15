export type EcommercePeriod = 'week' | 'month' | 'year'

export const ECOMMERCE_PERIOD_KPIS: Record<
  EcommercePeriod,
  {
    revenue: { value: string; delta: string }
    mrr: { value: string; delta: string }
    activeUsers: { value: string; delta: string }
    growth: { value: string; delta: string }
  }
> = {
  week: {
    revenue: { value: '$42,840', delta: '+14.2% from previous week' },
    mrr: { value: '$128,450', delta: '+4.8% net expansion' },
    activeUsers: { value: '18,920', delta: '+9.4% returning buyers' },
    growth: { value: '24.6%', delta: '+2.1 pts conversion velocity' },
  },
  month: {
    revenue: { value: '$184,920', delta: '+18.5% from last month' },
    mrr: { value: '$136,200', delta: '+6.1% net expansion' },
    activeUsers: { value: '54,310', delta: '+12.3% returning buyers' },
    growth: { value: '29.4%', delta: '+3.8 pts conversion velocity' },
  },
  year: {
    revenue: { value: '$2,148,600', delta: '+31.7% year over year' },
    mrr: { value: '$149,800', delta: '+22.4% annual run rate' },
    activeUsers: { value: '312,480', delta: '+27.1% returning buyers' },
    growth: { value: '34.2%', delta: '+5.4 pts conversion velocity' },
  },
}

export const ECOMMERCE_REVENUE_SERIES: Record<
  EcommercePeriod,
  { label: string; desktop: number; mobile: number }[]
> = {
  week: [
    { label: 'Mon', desktop: 4100, mobile: 2450 },
    { label: 'Tue', desktop: 4680, mobile: 2890 },
    { label: 'Wed', desktop: 3920, mobile: 3120 },
    { label: 'Thu', desktop: 5210, mobile: 3560 },
    { label: 'Fri', desktop: 5840, mobile: 3940 },
    { label: 'Sat', desktop: 4490, mobile: 4210 },
    { label: 'Sun', desktop: 3790, mobile: 3640 },
  ],
  month: [
    { label: 'W1', desktop: 26400, mobile: 18200 },
    { label: 'W2', desktop: 29800, mobile: 21400 },
    { label: 'W3', desktop: 27900, mobile: 22900 },
    { label: 'W4', desktop: 34200, mobile: 25120 },
  ],
  year: [
    { label: 'Q1', desktop: 285000, mobile: 194000 },
    { label: 'Q2', desktop: 312000, mobile: 228000 },
    { label: 'Q3', desktop: 348000, mobile: 264000 },
    { label: 'Q4', desktop: 410000, mobile: 307600 },
  ],
}

export const RETURNING_RATE_SERIES: Record<
  EcommercePeriod,
  { label: string; returning: number; firstTime: number }[]
> = {
  week: [
    { label: 'Mon', returning: 38, firstTime: 62 },
    { label: 'Tue', returning: 41, firstTime: 59 },
    { label: 'Wed', returning: 44, firstTime: 56 },
    { label: 'Thu', returning: 46, firstTime: 54 },
    { label: 'Fri', returning: 49, firstTime: 51 },
    { label: 'Sat', returning: 52, firstTime: 48 },
    { label: 'Sun', returning: 50, firstTime: 50 },
  ],
  month: [
    { label: 'W1', returning: 41, firstTime: 59 },
    { label: 'W2', returning: 45, firstTime: 55 },
    { label: 'W3', returning: 48, firstTime: 52 },
    { label: 'W4', returning: 53, firstTime: 47 },
  ],
  year: [
    { label: 'Q1', returning: 36, firstTime: 64 },
    { label: 'Q2', returning: 42, firstTime: 58 },
    { label: 'Q3', returning: 47, firstTime: 53 },
    { label: 'Q4', returning: 54, firstTime: 46 },
  ],
}

export const SALES_BY_LOCATION = [
  {
    label: 'United States',
    valueLabel: '$84,210',
    percent: 100,
    sublabel: '42%',
  },
  { label: 'Indonesia', valueLabel: '$46,180', percent: 55, sublabel: '23%' },
  { label: 'Germany', valueLabel: '$29,400', percent: 35, sublabel: '15%' },
  {
    label: 'United Kingdom',
    valueLabel: '$22,650',
    percent: 27,
    sublabel: '11%',
  },
  { label: 'Singapore', valueLabel: '$17,920', percent: 21, sublabel: '9%' },
]

export const STORE_VISIT_SOURCES = [
  { name: 'Direct', value: 4200, fill: 'var(--chart-1)' },
  { name: 'Social', value: 2850, fill: 'var(--chart-2)' },
  { name: 'Organic Search', value: 3480, fill: 'var(--chart-3)' },
  { name: 'Email Campaigns', value: 1640, fill: 'var(--chart-4)' },
]

export const REVIEW_DISTRIBUTION = [
  { label: '5 stars', valueLabel: '68%', percent: 68 },
  { label: '4 stars', valueLabel: '19%', percent: 19 },
  { label: '3 stars', valueLabel: '8%', percent: 8 },
  { label: '2 stars', valueLabel: '3%', percent: 3 },
  { label: '1 star', valueLabel: '2%', percent: 2 },
]

export type ProductStatus = 'active' | 'draft' | 'archived'

export type ProductReview = {
  id: string
  author: string
  rating: number
  date: string
  comment: string
}

export type EcommerceProduct = {
  id: string
  sku: string
  name: string
  category: string
  price: number
  compareAtPrice?: number
  stock: number
  unitsSold: number
  rating: number
  status: ProductStatus
  colors: string[]
  sizes: string[]
  description: string
  reviews: ProductReview[]
}

export const INITIAL_PRODUCTS: EcommerceProduct[] = [
  {
    id: 'prod-01',
    sku: 'VLM-SND-101',
    name: 'Studio Wireless ANC Headphones',
    category: 'Audio',
    price: 249,
    compareAtPrice: 289,
    stock: 42,
    unitsSold: 618,
    rating: 4.9,
    status: 'active',
    colors: ['Graphite', 'Chalk', 'Slate'],
    sizes: ['One Size'],
    description:
      'Dual-driver over-ear monitoring headphones with 42h battery runtime and low-latency USB-C audio.',
    reviews: [
      {
        id: 'rev-1',
        author: 'Raka Pratama',
        rating: 5,
        date: '2026-12-08',
        comment: 'Neutral frequency response and zero clamping fatigue.',
      },
      {
        id: 'rev-2',
        author: 'Sora Takahashi',
        rating: 5,
        date: '2026-12-02',
        comment: 'Battery lasts a full work week on flights.',
      },
      {
        id: 'rev-3',
        author: 'Nadia Kusuma',
        rating: 4,
        date: '2026-11-26',
        comment:
          'Multipoint Bluetooth pairing switches cleanly between phone and MacBook.',
      },
      {
        id: 'rev-4',
        author: 'Jonas Park',
        rating: 5,
        date: '2026-11-18',
        comment:
          'USB-C lossless DAC mode is crisp for daily video calls and editing.',
      },
    ],
  },
  {
    id: 'prod-02',
    sku: 'VLM-WRK-204',
    name: 'Minimal Aluminum Laptop Stand',
    category: 'Workspace',
    price: 89,
    stock: 8,
    unitsSold: 492,
    rating: 4.8,
    status: 'active',
    colors: ['Anodized Silver', 'Obsidian'],
    sizes: ['14-inch', '16-inch'],
    description:
      'CNC-machined unibody riser with cable passthrough channel and silicone grip pads.',
    reviews: [
      {
        id: 'rev-3',
        author: 'Elena Rostova',
        rating: 5,
        date: '2026-12-09',
        comment: 'Rock-solid hinge weight tolerance.',
      },
    ],
  },
  {
    id: 'prod-03',
    sku: 'VLM-INP-309',
    name: 'Tactile 75% Mechanical Keyboard',
    category: 'Peripherals',
    price: 169,
    compareAtPrice: 199,
    stock: 27,
    unitsSold: 435,
    rating: 4.7,
    status: 'active',
    colors: ['Matte Black', 'Sandstone'],
    sizes: ['US ANSI', 'ISO'],
    description:
      'Hot-swappable gasket-mounted 75% board with PBT keycaps and tri-mode wireless sync.',
    reviews: [
      {
        id: 'rev-4',
        author: 'Darius Vance',
        rating: 4,
        date: '2026-11-28',
        comment: 'Clean acoustic profile out of the box.',
      },
    ],
  },
  {
    id: 'prod-04',
    sku: 'VLM-BAG-412',
    name: 'Weatherproof Transit Backpack 22L',
    category: 'Carry',
    price: 145,
    stock: 19,
    unitsSold: 320,
    rating: 4.6,
    status: 'active',
    colors: ['Charcoal', 'Olive', 'Navy'],
    sizes: ['22L', '28L'],
    description:
      'Ballistic nylon daily pack with suspended 16-inch laptop vault and luggage passthrough.',
    reviews: [],
  },
  {
    id: 'prod-05',
    sku: 'VLM-LGT-515',
    name: 'Asymmetric Monitor Light Bar',
    category: 'Workspace',
    price: 74,
    stock: 6,
    unitsSold: 288,
    rating: 4.5,
    status: 'active',
    colors: ['Matte Black'],
    sizes: ['Standard', 'Ultrawide'],
    description:
      'Zero-glare optical asymmetrical desk lamp with wireless rotary dimmer puck.',
    reviews: [],
  },
  {
    id: 'prod-06',
    sku: 'VLM-PWR-620',
    name: 'GaN 140W 4-Port Desk Charger',
    category: 'Accessories',
    price: 95,
    stock: 64,
    unitsSold: 254,
    rating: 4.8,
    status: 'active',
    colors: ['Space Gray'],
    sizes: ['US/ID Plug', 'EU Plug'],
    description:
      'Compact desktop power hub supporting dual 65W USB-C PD laptop fast charging.',
    reviews: [],
  },
  {
    id: 'prod-07',
    sku: 'VLM-CAM-701',
    name: '4K Continuity Desk Webcam',
    category: 'Peripherals',
    price: 179,
    stock: 14,
    unitsSold: 198,
    rating: 4.4,
    status: 'active',
    colors: ['Graphite'],
    sizes: ['One Size'],
    description:
      'Low-light Sony CMOS sensor webcam with hardware privacy shutter and magnetic mount.',
    reviews: [],
  },
  {
    id: 'prod-08',
    sku: 'VLM-PAD-805',
    name: 'Merino Felt Desk Mat Large',
    category: 'Workspace',
    price: 54,
    stock: 0,
    unitsSold: 176,
    rating: 4.6,
    status: 'archived',
    colors: ['Heather Gray', 'Charcoal'],
    sizes: ['Medium', 'Large'],
    description:
      'Soft dense wool felt desk blotter with natural anti-slip rubberized backing.',
    reviews: [],
  },
]

export type OrderStatus =
  | 'pending'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type PaymentStatus = 'paid' | 'pending' | 'refunded'

export type EcommerceOrder = {
  id: string
  customer: string
  email: string
  phone: string
  address: string
  date: string
  items: { sku: string; name: string; qty: number; unitPrice: number }[]
  shipping: number
  tax: number
  total: number
  orderStatus: OrderStatus
  paymentStatus: PaymentStatus
  trackingId: string
  note: string
}

export const INITIAL_ORDERS: EcommerceOrder[] = [
  {
    id: 'ORD-4821',
    customer: 'Kenneth Thompson',
    email: 'kenneth.t@example.com',
    phone: '+1 (415) 555-0192',
    address: '742 Howard St, San Francisco, CA 94105',
    date: '2026-12-14',
    items: [
      {
        sku: 'VLM-SND-101',
        name: 'Studio Wireless ANC Headphones',
        qty: 1,
        unitPrice: 249,
      },
      {
        sku: 'VLM-LGT-515',
        name: 'Asymmetric Monitor Light Bar',
        qty: 1,
        unitPrice: 74,
      },
    ],
    shipping: 12,
    tax: 26,
    total: 361,
    orderStatus: 'delivered',
    paymentStatus: 'paid',
    trackingId: 'TRK-88940211',
    note: 'Leave parcel at concierge desk.',
  },
  {
    id: 'ORD-4822',
    customer: 'Nadia Kusuma',
    email: 'nadia.k@example.com',
    phone: '+62 812-3456-7890',
    address: 'Jl. Senopati No. 88, Jakarta Selatan 12190',
    date: '2026-12-14',
    items: [
      {
        sku: 'VLM-INP-309',
        name: 'Tactile 75% Mechanical Keyboard',
        qty: 2,
        unitPrice: 169,
      },
    ],
    shipping: 15,
    tax: 27,
    total: 380,
    orderStatus: 'shipped',
    paymentStatus: 'paid',
    trackingId: 'TRK-88940248',
    note: 'Priority courier requested.',
  },
  {
    id: 'ORD-4823',
    customer: 'Sofia Almeida',
    email: 'sofia.a@example.com',
    phone: '+351 912 345 678',
    address: 'Av. da Liberdade 210, Lisboa 1250-148',
    date: '2026-12-13',
    items: [
      {
        sku: 'VLM-BAG-412',
        name: 'Weatherproof Transit Backpack 22L',
        qty: 1,
        unitPrice: 145,
      },
      {
        sku: 'VLM-PWR-620',
        name: 'GaN 140W 4-Port Desk Charger',
        qty: 1,
        unitPrice: 95,
      },
    ],
    shipping: 18,
    tax: 19,
    total: 277,
    orderStatus: 'packed',
    paymentStatus: 'paid',
    trackingId: 'TRK-88940281',
    note: '',
  },
  {
    id: 'ORD-4824',
    customer: 'Marcus Delgado',
    email: 'marcus.d@example.com',
    phone: '+1 (212) 555-0134',
    address: '115 Mercer St, New York, NY 10012',
    date: '2026-12-12',
    items: [
      {
        sku: 'VLM-CAM-701',
        name: '4K Continuity Desk Webcam',
        qty: 1,
        unitPrice: 179,
      },
    ],
    shipping: 10,
    tax: 14,
    total: 203,
    orderStatus: 'pending',
    paymentStatus: 'pending',
    trackingId: 'TRK-88940304',
    note: 'Awaiting bank settlement confirmation.',
  },
  {
    id: 'ORD-4825',
    customer: 'Hannah Lindqvist',
    email: 'hannah.l@example.com',
    phone: '+46 70 123 45 67',
    address: 'Sveavagen 44, Stockholm 111 34',
    date: '2026-12-11',
    items: [
      {
        sku: 'VLM-WRK-204',
        name: 'Minimal Aluminum Laptop Stand',
        qty: 2,
        unitPrice: 89,
      },
    ],
    shipping: 14,
    tax: 15,
    total: 207,
    orderStatus: 'cancelled',
    paymentStatus: 'refunded',
    trackingId: 'TRK-88940119',
    note: 'Customer requested size change after placement.',
  },
  {
    id: 'ORD-4826',
    customer: 'Jonas Park',
    email: 'jonas.p@example.com',
    phone: '+65 8123 4567',
    address: '10 Anson Rd, Singapore 079903',
    date: '2026-12-10',
    items: [
      {
        sku: 'VLM-SND-101',
        name: 'Studio Wireless ANC Headphones',
        qty: 2,
        unitPrice: 249,
      },
    ],
    shipping: 0,
    tax: 39,
    total: 537,
    orderStatus: 'delivered',
    paymentStatus: 'paid',
    trackingId: 'TRK-88939902',
    note: 'Corporate bulk discount applied.',
  },
  {
    id: 'ORD-4827',
    customer: 'Camille Laurent',
    email: 'camille.l@example.com',
    phone: '+33 6 12 34 56 78',
    address: '18 Rue de Rivoli, Paris 75004',
    date: '2026-12-09',
    items: [
      {
        sku: 'VLM-SND-101',
        name: 'Studio Wireless ANC Headphones',
        qty: 1,
        unitPrice: 249,
      },
    ],
    shipping: 12,
    tax: 20,
    total: 281,
    orderStatus: 'delivered',
    paymentStatus: 'paid',
    trackingId: 'TRK-88939840',
    note: '',
  },
  {
    id: 'ORD-4828',
    customer: 'Tomasz Zielinski',
    email: 'tomasz.z@example.com',
    phone: '+48 501 234 567',
    address: 'Marszalkowska 90, Warsaw 00-517',
    date: '2026-12-08',
    items: [
      {
        sku: 'VLM-LGT-515',
        name: 'Asymmetric Monitor Light Bar',
        qty: 3,
        unitPrice: 74,
      },
    ],
    shipping: 15,
    tax: 18,
    total: 255,
    orderStatus: 'shipped',
    paymentStatus: 'paid',
    trackingId: 'TRK-88939712',
    note: 'Office delivery hours 09:00-17:00.',
  },
  {
    id: 'ORD-4829',
    customer: 'Ayu Pratama',
    email: 'ayu.p@example.com',
    phone: '+62 811-2233-4455',
    address: 'Jl. Dago No. 41, Bandung 40135',
    date: '2026-12-07',
    items: [
      {
        sku: 'VLM-BAG-412',
        name: 'Weatherproof Transit Backpack 22L',
        qty: 1,
        unitPrice: 145,
      },
    ],
    shipping: 8,
    tax: 12,
    total: 165,
    orderStatus: 'pending',
    paymentStatus: 'pending',
    trackingId: 'TRK-PENDING',
    note: 'Waiting courier pickup scan.',
  },
  {
    id: 'ORD-4830',
    customer: 'Diego Ramirez',
    email: 'diego.r@example.com',
    phone: '+52 55 1234 5678',
    address: 'Av. Reforma 222, CDMX 06600',
    date: '2026-12-06',
    items: [
      {
        sku: 'VLM-PWR-620',
        name: 'GaN 140W 4-Port Desk Charger',
        qty: 2,
        unitPrice: 95,
      },
    ],
    shipping: 10,
    tax: 15,
    total: 215,
    orderStatus: 'delivered',
    paymentStatus: 'paid',
    trackingId: 'TRK-88939501',
    note: '',
  },
  {
    id: 'ORD-4831',
    customer: 'Wei Zhang',
    email: 'wei.z@example.com',
    phone: '+1 (408) 555-0188',
    address: '880 Harrison St, San Jose, CA 95113',
    date: '2026-12-05',
    items: [
      {
        sku: 'VLM-INP-309',
        name: 'Tactile 75% Mechanical Keyboard',
        qty: 1,
        unitPrice: 169,
      },
    ],
    shipping: 9,
    tax: 14,
    total: 192,
    orderStatus: 'shipped',
    paymentStatus: 'paid',
    trackingId: 'TRK-88939410',
    note: '',
  },
  {
    id: 'ORD-4832',
    customer: 'Elena Costa',
    email: 'elena.c@example.com',
    phone: '+34 612 345 678',
    address: 'Passeig de Gracia 55, Barcelona 08007',
    date: '2026-12-04',
    items: [
      {
        sku: 'VLM-CAM-701',
        name: '4K Continuity Desk Webcam',
        qty: 1,
        unitPrice: 179,
      },
    ],
    shipping: 12,
    tax: 15,
    total: 206,
    orderStatus: 'pending',
    paymentStatus: 'pending',
    trackingId: 'TRK-PENDING',
    note: 'Awaiting customs invoice verification.',
  },
]
