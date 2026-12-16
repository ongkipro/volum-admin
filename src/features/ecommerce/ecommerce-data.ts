import { format, isValid, parseISO } from 'date-fns'

export type EcommercePeriod = 'week' | 'month' | 'year'

type EcommerceOverviewKpi = {
  id: 'revenue' | 'mrr' | 'activeUsers' | 'growth'
  title: string
  value: string
  delta: string
  suffix: string
  positive: boolean
}

export const ECOMMERCE_OVERVIEW_KPIS: EcommerceOverviewKpi[] = [
  {
    id: 'revenue',
    title: 'Revenue',
    value: '$184,920',
    delta: '+18.5%',
    suffix: 'vs last month',
    positive: true,
  },
  {
    id: 'mrr',
    title: 'MRR',
    value: '$136.2K',
    delta: '+6.1%',
    suffix: 'vs last month',
    positive: true,
  },
  {
    id: 'activeUsers',
    title: 'Active Users',
    value: '54.3K',
    delta: '+12.3%',
    suffix: 'vs last month',
    positive: true,
  },
  {
    id: 'growth',
    title: 'User Growth',
    value: '11.3%',
    delta: '-1.2%',
    suffix: 'vs last month',
    positive: false,
  },
]

export const ECOMMERCE_REVENUE_MONTHS = [
  { month: 'Jan', desktop: 18600, mobile: 11200 },
  { month: 'Feb', desktop: 30500, mobile: 24800 },
  { month: 'Mar', desktop: 27200, mobile: 14900 },
  { month: 'Apr', desktop: 15800, mobile: 26400 },
  { month: 'May', desktop: 12400, mobile: 16200 },
  { month: 'Jun', desktop: 31900, mobile: 24100 },
]

export const RETURNING_RATE_SUMMARY: Record<
  EcommercePeriod,
  { total: string; delta: string; positive: boolean }
> = {
  week: { total: '$3,940', delta: '+1.8%', positive: true },
  month: { total: '$14,820', delta: '+4.1%', positive: true },
  year: { total: '$42,379', delta: '+2.5%', positive: true },
}

export const RETURNING_RATE_SERIES: Record<
  EcommercePeriod,
  { label: string; returning: number; newBuyers: number }[]
> = {
  week: [
    { label: 'Mon', returning: 520, newBuyers: 310 },
    { label: 'Tue', returning: 640, newBuyers: 380 },
    { label: 'Wed', returning: 590, newBuyers: 410 },
    { label: 'Thu', returning: 720, newBuyers: 360 },
    { label: 'Fri', returning: 840, newBuyers: 490 },
    { label: 'Sat', returning: 790, newBuyers: 510 },
    { label: 'Sun', returning: 910, newBuyers: 440 },
  ],
  month: [
    { label: 'W1', returning: 1620, newBuyers: 980 },
    { label: 'W2', returning: 1890, newBuyers: 1240 },
    { label: 'W3', returning: 1740, newBuyers: 1110 },
    { label: 'W4', returning: 2150, newBuyers: 1380 },
    { label: 'W5', returning: 2480, newBuyers: 1490 },
    { label: 'W6', returning: 2290, newBuyers: 1620 },
    { label: 'W7', returning: 2640, newBuyers: 1510 },
    { label: 'W8', returning: 2910, newBuyers: 1720 },
  ],
  year: [
    { label: 'Feb', returning: 2100, newBuyers: 1150 },
    { label: 'Mar', returning: 3250, newBuyers: 2380 },
    { label: 'Apr', returning: 2920, newBuyers: 1640 },
    { label: 'May', returning: 4680, newBuyers: 1920 },
    { label: 'Jun', returning: 4410, newBuyers: 2480 },
    { label: 'Jul', returning: 3620, newBuyers: 1740 },
    { label: 'Aug', returning: 3940, newBuyers: 2290 },
    { label: 'Sep', returning: 4820, newBuyers: 2860 },
    { label: 'Oct', returning: 4510, newBuyers: 2420 },
    { label: 'Nov', returning: 4120, newBuyers: 1880 },
    { label: 'Dec', returning: 5980, newBuyers: 3940 },
  ],
}

export const SALES_BY_LOCATION = [
  {
    label: 'United States',
    valueLabel: '$1.27M',
    percent: 100,
    delta: '+5.2%',
    positive: true,
  },
  {
    label: 'Indonesia',
    valueLabel: '$1.20M',
    percent: 94,
    delta: '+7.8%',
    positive: true,
  },
  {
    label: 'Germany',
    valueLabel: '$945K',
    percent: 74,
    delta: '-2.1%',
    positive: false,
  },
  {
    label: 'United Kingdom',
    valueLabel: '$900K',
    percent: 70,
    delta: '+3.4%',
    positive: true,
  },
  {
    label: 'Singapore',
    valueLabel: '$675K',
    percent: 53,
    delta: '+1.2%',
    positive: true,
  },
  {
    label: 'Canada',
    valueLabel: '$475K',
    percent: 38,
    delta: '+1.0%',
    positive: true,
  },
  {
    label: 'Australia',
    valueLabel: '$410K',
    percent: 33,
    delta: '+2.4%',
    positive: true,
  },
  {
    label: 'Japan',
    valueLabel: '$360K',
    percent: 28,
    delta: '-0.8%',
    positive: false,
  },
]

export const STORE_VISIT_SOURCES = [
  {
    name: 'Direct',
    value: 4200,
    percent: 29.4,
    fill: '#10b981',
    dotClass: 'bg-emerald-500',
  },
  {
    name: 'Social',
    value: 3480,
    percent: 24.4,
    fill: '#0ea5e9',
    dotClass: 'bg-sky-500',
  },
  {
    name: 'Email',
    value: 2540,
    percent: 17.8,
    fill: '#f59e0b',
    dotClass: 'bg-amber-500',
  },
  {
    name: 'Referrals',
    value: 2410,
    percent: 16.9,
    fill: '#f43f5e',
    dotClass: 'bg-rose-500',
  },
  {
    name: 'Other',
    value: 1640,
    percent: 11.5,
    fill: '#8b5cf6',
    dotClass: 'bg-violet-500',
  },
]

export const REVIEW_DISTRIBUTION = [
  { stars: 5, count: 4000, percent: 68 },
  { stars: 4, count: 2100, percent: 19 },
  { stars: 3, count: 800, percent: 8 },
  { stars: 2, count: 631, percent: 3 },
  { stars: 1, count: 344, percent: 2 },
]

export const FEATURED_REVIEW = {
  rating: 5,
  date: 'Dec 12, 2026',
  title: 'Exceeded my expectations',
  comment:
    "I was skeptical at first, but this gear has completely streamlined my studio setup. The build quality is outstanding and it's effortless to use daily.",
  author: 'Sarah J.',
}

export type ProductStatus = 'active' | 'draft' | 'archived'

export type ProductReview = {
  id: string
  author: string
  rating: number
  date: string
  title?: string
  comment: string
}

export type EcommerceProduct = {
  id: string
  sku: string
  name: string
  brand: string
  weight: string
  publishedAt: string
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
    brand: 'Volum Studio',
    weight: '285 g',
    publishedAt: 'Dec 08, 2026',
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
        title: 'Neutral studio clarity',
        comment: 'Neutral frequency response and zero clamping fatigue.',
      },
      {
        id: 'rev-2',
        author: 'Sora Takahashi',
        rating: 5,
        date: '2026-12-02',
        title: 'Full work-week battery',
        comment: 'Battery lasts a full work week on flights.',
      },
      {
        id: 'rev-3',
        author: 'Nadia Kusuma',
        rating: 4,
        date: '2026-11-26',
        title: 'Effortless multipoint sync',
        comment:
          'Multipoint Bluetooth pairing switches cleanly between phone and MacBook.',
      },
      {
        id: 'rev-4',
        author: 'Jonas Park',
        rating: 5,
        date: '2026-11-18',
        title: 'Crisp USB-C DAC mode',
        comment:
          'USB-C lossless DAC mode is crisp for daily video calls and editing.',
      },
    ],
  },
  {
    id: 'prod-02',
    sku: 'VLM-WRK-204',
    name: 'Minimal Aluminum Laptop Stand',
    brand: 'Volum Studio',
    weight: '640 g',
    publishedAt: 'Nov 24, 2026',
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
        id: 'rev-p2-1',
        author: 'Elena Rostova',
        rating: 5,
        date: '2026-12-09',
        title: 'Solid machined hinge',
        comment: 'Rock-solid hinge weight tolerance.',
      },
    ],
  },
  {
    id: 'prod-03',
    sku: 'VLM-INP-309',
    name: 'Tactile 75% Mechanical Keyboard',
    brand: 'Volum Studio',
    weight: '920 g',
    publishedAt: 'Nov 19, 2026',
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
        id: 'rev-p3-1',
        author: 'Darius Vance',
        rating: 4,
        date: '2026-11-28',
        title: 'Great acoustic profile',
        comment: 'Clean acoustic profile out of the box.',
      },
    ],
  },
  {
    id: 'prod-04',
    sku: 'VLM-BAG-412',
    name: 'Weatherproof Transit Backpack 22L',
    brand: 'Volum Studio',
    weight: '1,120 g',
    publishedAt: 'Nov 12, 2026',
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
    brand: 'Volum Studio',
    weight: '480 g',
    publishedAt: 'Nov 04, 2026',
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
    brand: 'Volum Studio',
    weight: '310 g',
    publishedAt: 'Oct 29, 2026',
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
    brand: 'Volum Studio',
    weight: '195 g',
    publishedAt: 'Oct 20, 2026',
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
    brand: 'Volum Studio',
    weight: '540 g',
    publishedAt: 'Oct 14, 2026',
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
  {
    id: 'prod-09',
    sku: 'VLM-SND-208',
    name: 'Studio Condenser Desk Mic',
    brand: 'Volum Studio',
    weight: '430 g',
    publishedAt: 'Oct 08, 2026',
    category: 'Audio',
    price: 139,
    stock: 16,
    unitsSold: 244,
    rating: 4.7,
    status: 'active',
    colors: ['Matte Black', 'Silver'],
    sizes: ['One Size'],
    description:
      'Cardioid USB-C podcast and voice condenser microphone with integrated shock mount and mute touch sensor.',
    reviews: [],
  },
  {
    id: 'prod-10',
    sku: 'VLM-INP-415',
    name: 'Low-Profile Wireless Mouse',
    brand: 'Volum Studio',
    weight: '82 g',
    publishedAt: 'Oct 01, 2026',
    category: 'Peripherals',
    price: 79,
    stock: 3,
    unitsSold: 212,
    rating: 4.6,
    status: 'active',
    colors: ['Graphite', 'Chalk'],
    sizes: ['One Size'],
    description:
      'Silent magnetic-scroll ergonomic mouse with 8,000 DPI glass tracking and 3-device wireless switch.',
    reviews: [],
  },
  {
    id: 'prod-11',
    sku: 'VLM-BAG-520',
    name: 'Tech Organizer Sling Pouch',
    brand: 'Volum Studio',
    weight: '290 g',
    publishedAt: 'Sep 22, 2026',
    category: 'Carry',
    price: 59,
    stock: 0,
    unitsSold: 184,
    rating: 4.5,
    status: 'draft',
    colors: ['Charcoal', 'Navy'],
    sizes: ['2L', '4L'],
    description:
      'Structured accordion travel pouch with weatherproof zippers for chargers, SSDs, and cables.',
    reviews: [],
  },
  {
    id: 'prod-12',
    sku: 'VLM-PWR-710',
    name: 'Braided Thunderbolt 4 Cable 2m',
    brand: 'Volum Studio',
    weight: '95 g',
    publishedAt: 'Sep 14, 2026',
    category: 'Accessories',
    price: 39,
    stock: 82,
    unitsSold: 165,
    rating: 4.8,
    status: 'active',
    colors: ['Matte Black'],
    sizes: ['1m', '2m'],
    description:
      '40Gbps braided USB4 / Thunderbolt 4 cable rated for 240W Extended Power Range delivery and dual 6K displays.',
    reviews: [],
  },
]

const STUDIO_GALLERY_POOL = [
  '/images/products/headphones.jpg',
  '/images/products/keyboard.jpg',
  '/images/products/laptop-stand.jpg',
  '/images/products/webcam.jpg',
  '/images/products/light-bar.jpg',
  '/images/products/charger.jpg',
  '/images/products/backpack.jpg',
]

const PRODUCT_THUMBNAILS: Record<string, string> = {
  'VLM-SND-101': '/images/products/headphones.jpg',
  'VLM-WRK-204': '/images/products/laptop-stand.jpg',
  'VLM-INP-309': '/images/products/keyboard.jpg',
  'VLM-BAG-412': '/images/products/backpack.jpg',
  'VLM-LGT-515': '/images/products/light-bar.jpg',
  'VLM-PWR-620': '/images/products/charger.jpg',
  'VLM-CAM-701': '/images/products/webcam.jpg',
  'VLM-PAD-805': '/images/products/laptop-stand.jpg',
  'VLM-SND-208': '/images/products/headphones.jpg',
  'VLM-INP-415': '/images/products/keyboard.jpg',
  'VLM-BAG-520': '/images/products/backpack.jpg',
  'VLM-PWR-710': '/images/products/charger.jpg',
}

export function getProductThumbnail(sku: string): string {
  return PRODUCT_THUMBNAILS[sku] ?? '/images/products/headphones.jpg'
}

export function getProductGallery(sku: string): string[] {
  const lead = getProductThumbnail(sku)
  const companions = STUDIO_GALLERY_POOL.filter((src) => src !== lead).slice(
    0,
    3
  )
  return [lead, ...companions]
}

export function formatOrderDate(isoDate: string): string {
  const parsed = parseISO(isoDate)
  return isValid(parsed) ? format(parsed, 'MMM d, yyyy') : isoDate
}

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
  orderType: 'Sale' | 'Refund'
  items: { sku: string; name: string; qty: number; unitPrice: number }[]
  discount: number
  shipping: number
  tax: number
  total: number
  orderStatus: OrderStatus
  paymentStatus: PaymentStatus
  paymentMethod: string
  trackingId: string
  timeline: {
    processing: string
    shipped: string
    outForDelivery: string
    delivered: string
  }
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
    orderType: 'Sale',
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
    discount: 10,
    shipping: 12,
    tax: 26,
    total: 351,
    orderStatus: 'delivered',
    paymentStatus: 'paid',
    paymentMethod: 'Visa ending in 4242',
    trackingId: '1Z 999 AA1 0123 4567 84',
    timeline: {
      processing: 'Dec 11',
      shipped: 'Dec 12',
      outForDelivery: 'Dec 13',
      delivered: 'Dec 14',
    },
    note: 'Leave parcel at concierge desk.',
  },
  {
    id: 'ORD-4822',
    customer: 'Nadia Kusuma',
    email: 'nadia.k@example.com',
    phone: '+62 812-3456-7890',
    address: 'Jl. Senopati No. 88, Jakarta Selatan 12190',
    date: '2026-12-14',
    orderType: 'Sale',
    items: [
      {
        sku: 'VLM-INP-309',
        name: 'Tactile 75% Mechanical Keyboard',
        qty: 2,
        unitPrice: 169,
      },
    ],
    discount: 10,
    shipping: 15,
    tax: 27,
    total: 370,
    orderStatus: 'shipped',
    paymentStatus: 'paid',
    paymentMethod: 'Mastercard ending in 8819',
    trackingId: '1Z 999 AA1 0123 4822 19',
    timeline: {
      processing: 'Dec 12',
      shipped: 'Dec 14',
      outForDelivery: 'Est. Dec 17',
      delivered: 'Est. Dec 18',
    },
    note: 'Priority courier requested.',
  },
  {
    id: 'ORD-4823',
    customer: 'Sofia Almeida',
    email: 'sofia.a@example.com',
    phone: '+351 912 345 678',
    address: 'Av. da Liberdade 210, Lisboa 1250-148',
    date: '2026-12-13',
    orderType: 'Sale',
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
    discount: 0,
    shipping: 18,
    tax: 19,
    total: 277,
    orderStatus: 'packed',
    paymentStatus: 'paid',
    paymentMethod: 'Apple Pay · 1094',
    trackingId: '1Z 999 AA1 0123 4823 40',
    timeline: {
      processing: 'Dec 13',
      shipped: 'Dec 15',
      outForDelivery: 'Est. Dec 18',
      delivered: 'Est. Dec 19',
    },
    note: '',
  },
  {
    id: 'ORD-4824',
    customer: 'Marcus Delgado',
    email: 'marcus.d@example.com',
    phone: '+1 (212) 555-0134',
    address: '115 Mercer St, New York, NY 10012',
    date: '2026-12-12',
    orderType: 'Sale',
    items: [
      {
        sku: 'VLM-CAM-701',
        name: '4K Continuity Desk Webcam',
        qty: 1,
        unitPrice: 179,
      },
    ],
    discount: 0,
    shipping: 10,
    tax: 14,
    total: 203,
    orderStatus: 'pending',
    paymentStatus: 'pending',
    paymentMethod: 'Visa ending in 7721',
    trackingId: '1Z 999 AA1 0123 4824 05',
    timeline: {
      processing: 'Dec 12',
      shipped: 'Est. Dec 17',
      outForDelivery: 'Est. Dec 19',
      delivered: 'Est. Dec 21',
    },
    note: 'Awaiting bank settlement confirmation.',
  },
  {
    id: 'ORD-4825',
    customer: 'Hannah Lindqvist',
    email: 'hannah.l@example.com',
    phone: '+46 70 123 45 67',
    address: 'Sveavagen 44, Stockholm 111 34',
    date: '2026-12-11',
    orderType: 'Refund',
    items: [
      {
        sku: 'VLM-WRK-204',
        name: 'Minimal Aluminum Laptop Stand',
        qty: 2,
        unitPrice: 89,
      },
    ],
    discount: 0,
    shipping: 14,
    tax: 15,
    total: 207,
    orderStatus: 'cancelled',
    paymentStatus: 'refunded',
    paymentMethod: 'Visa ending in 5509',
    trackingId: '1Z 999 AA1 0123 4825 11',
    timeline: {
      processing: 'Dec 11',
      shipped: 'Cancelled',
      outForDelivery: 'Cancelled',
      delivered: 'Refunded',
    },
    note: 'Customer requested size change after placement.',
  },
  {
    id: 'ORD-4826',
    customer: 'Jonas Park',
    email: 'jonas.p@example.com',
    phone: '+65 8123 4567',
    address: '10 Anson Rd, Singapore 079903',
    date: '2026-12-10',
    orderType: 'Sale',
    items: [
      {
        sku: 'VLM-SND-101',
        name: 'Studio Wireless ANC Headphones',
        qty: 2,
        unitPrice: 249,
      },
    ],
    discount: 0,
    shipping: 0,
    tax: 39,
    total: 537,
    orderStatus: 'delivered',
    paymentStatus: 'paid',
    paymentMethod: 'Amex ending in 3001',
    trackingId: '1Z 999 AA1 0123 4826 88',
    timeline: {
      processing: 'Dec 7',
      shipped: 'Dec 8',
      outForDelivery: 'Dec 9',
      delivered: 'Dec 10',
    },
    note: 'Corporate bulk discount applied.',
  },
  {
    id: 'ORD-4827',
    customer: 'Camille Laurent',
    email: 'camille.l@example.com',
    phone: '+33 6 12 34 56 78',
    address: '18 Rue de Rivoli, Paris 75004',
    date: '2026-12-09',
    orderType: 'Sale',
    items: [
      {
        sku: 'VLM-SND-101',
        name: 'Studio Wireless ANC Headphones',
        qty: 1,
        unitPrice: 249,
      },
    ],
    discount: 0,
    shipping: 12,
    tax: 20,
    total: 281,
    orderStatus: 'delivered',
    paymentStatus: 'paid',
    paymentMethod: 'Visa ending in 1904',
    trackingId: '1Z 999 AA1 0123 4827 32',
    timeline: {
      processing: 'Dec 6',
      shipped: 'Dec 7',
      outForDelivery: 'Dec 8',
      delivered: 'Dec 9',
    },
    note: '',
  },
  {
    id: 'ORD-4828',
    customer: 'Tomasz Zielinski',
    email: 'tomasz.z@example.com',
    phone: '+48 501 234 567',
    address: 'Marszalkowska 90, Warsaw 00-517',
    date: '2026-12-08',
    orderType: 'Sale',
    items: [
      {
        sku: 'VLM-LGT-515',
        name: 'Asymmetric Monitor Light Bar',
        qty: 3,
        unitPrice: 74,
      },
    ],
    discount: 0,
    shipping: 15,
    tax: 18,
    total: 255,
    orderStatus: 'shipped',
    paymentStatus: 'paid',
    paymentMethod: 'Mastercard ending in 6412',
    trackingId: '1Z 999 AA1 0123 4828 77',
    timeline: {
      processing: 'Dec 6',
      shipped: 'Dec 8',
      outForDelivery: 'Est. Dec 17',
      delivered: 'Est. Dec 18',
    },
    note: 'Office delivery hours 09:00-17:00.',
  },
  {
    id: 'ORD-4829',
    customer: 'Ayu Pratama',
    email: 'ayu.p@example.com',
    phone: '+62 811-2233-4455',
    address: 'Jl. Dago No. 41, Bandung 40135',
    date: '2026-12-07',
    orderType: 'Sale',
    items: [
      {
        sku: 'VLM-BAG-412',
        name: 'Weatherproof Transit Backpack 22L',
        qty: 1,
        unitPrice: 145,
      },
    ],
    discount: 0,
    shipping: 8,
    tax: 12,
    total: 165,
    orderStatus: 'pending',
    paymentStatus: 'pending',
    paymentMethod: 'QRIS Wallet · 2201',
    trackingId: '1Z 999 AA1 0123 4829 14',
    timeline: {
      processing: 'Dec 7',
      shipped: 'Est. Dec 17',
      outForDelivery: 'Est. Dec 19',
      delivered: 'Est. Dec 20',
    },
    note: 'Waiting courier pickup scan.',
  },
  {
    id: 'ORD-4830',
    customer: 'Diego Ramirez',
    email: 'diego.r@example.com',
    phone: '+52 55 1234 5678',
    address: 'Av. Reforma 222, CDMX 06600',
    date: '2026-12-06',
    orderType: 'Sale',
    items: [
      {
        sku: 'VLM-PWR-620',
        name: 'GaN 140W 4-Port Desk Charger',
        qty: 2,
        unitPrice: 95,
      },
    ],
    discount: 0,
    shipping: 10,
    tax: 15,
    total: 215,
    orderStatus: 'delivered',
    paymentStatus: 'paid',
    paymentMethod: 'Visa ending in 9930',
    trackingId: '1Z 999 AA1 0123 4830 61',
    timeline: {
      processing: 'Dec 3',
      shipped: 'Dec 4',
      outForDelivery: 'Dec 5',
      delivered: 'Dec 6',
    },
    note: '',
  },
  {
    id: 'ORD-4831',
    customer: 'Wei Zhang',
    email: 'wei.z@example.com',
    phone: '+1 (408) 555-0188',
    address: '880 Harrison St, San Jose, CA 95113',
    date: '2026-12-05',
    orderType: 'Sale',
    items: [
      {
        sku: 'VLM-INP-309',
        name: 'Tactile 75% Mechanical Keyboard',
        qty: 1,
        unitPrice: 169,
      },
    ],
    discount: 0,
    shipping: 9,
    tax: 14,
    total: 192,
    orderStatus: 'shipped',
    paymentStatus: 'paid',
    paymentMethod: 'Apple Pay · 4418',
    trackingId: '1Z 999 AA1 0123 4831 20',
    timeline: {
      processing: 'Dec 4',
      shipped: 'Dec 5',
      outForDelivery: 'Est. Dec 17',
      delivered: 'Est. Dec 18',
    },
    note: '',
  },
  {
    id: 'ORD-4832',
    customer: 'Elena Costa',
    email: 'elena.c@example.com',
    phone: '+34 612 345 678',
    address: 'Passeig de Gracia 55, Barcelona 08007',
    date: '2026-12-04',
    orderType: 'Refund',
    items: [
      {
        sku: 'VLM-CAM-701',
        name: '4K Continuity Desk Webcam',
        qty: 1,
        unitPrice: 179,
      },
    ],
    discount: 0,
    shipping: 12,
    tax: 15,
    total: 206,
    orderStatus: 'cancelled',
    paymentStatus: 'refunded',
    paymentMethod: 'Mastercard ending in 7120',
    trackingId: '1Z 999 AA1 0123 4832 09',
    timeline: {
      processing: 'Dec 4',
      shipped: 'Cancelled',
      outForDelivery: 'Cancelled',
      delivered: 'Refunded',
    },
    note: 'Awaiting customs invoice verification.',
  },
  {
    id: 'ORD-4833',
    customer: 'Liam Johnson',
    email: 'liam.j@example.com',
    phone: '+1 (312) 555-0148',
    address: '210 N Michigan Ave, Chicago, IL 60601',
    date: '2026-12-03',
    orderType: 'Sale',
    items: [
      {
        sku: 'VLM-WRK-204',
        name: 'Minimal Aluminum Laptop Stand',
        qty: 1,
        unitPrice: 89,
      },
    ],
    discount: 0,
    shipping: 8,
    tax: 7,
    total: 104,
    orderStatus: 'delivered',
    paymentStatus: 'paid',
    paymentMethod: 'Visa ending in 1234',
    trackingId: '1Z 999 AA1 0123 4833 55',
    timeline: {
      processing: 'Nov 30',
      shipped: 'Dec 1',
      outForDelivery: 'Dec 2',
      delivered: 'Dec 3',
    },
    note: 'Leave at reception desk.',
  },
  {
    id: 'ORD-4834',
    customer: 'Olivia Martin',
    email: 'olivia.m@example.com',
    phone: '+44 20 7946 0192',
    address: '24 Soho Square, London W1D 4FA',
    date: '2026-12-02',
    orderType: 'Sale',
    items: [
      {
        sku: 'VLM-PWR-620',
        name: 'GaN 140W 4-Port Desk Charger',
        qty: 1,
        unitPrice: 95,
      },
      {
        sku: 'VLM-LGT-515',
        name: 'Asymmetric Monitor Light Bar',
        qty: 1,
        unitPrice: 74,
      },
    ],
    discount: 10,
    shipping: 12,
    tax: 13,
    total: 184,
    orderStatus: 'delivered',
    paymentStatus: 'paid',
    paymentMethod: 'Mastercard ending in 4018',
    trackingId: '1Z 999 AA1 0123 4834 91',
    timeline: {
      processing: 'Nov 29',
      shipped: 'Nov 30',
      outForDelivery: 'Dec 1',
      delivered: 'Dec 2',
    },
    note: '',
  },
  {
    id: 'ORD-4835',
    customer: 'Noah Fischer',
    email: 'noah.f@example.com',
    phone: '+49 30 555 2190',
    address: 'Torstrasse 112, Berlin 10119',
    date: '2026-12-01',
    orderType: 'Sale',
    items: [
      {
        sku: 'VLM-CAM-701',
        name: '4K Continuity Desk Webcam',
        qty: 1,
        unitPrice: 179,
      },
    ],
    discount: 0,
    shipping: 10,
    tax: 14,
    total: 203,
    orderStatus: 'pending',
    paymentStatus: 'pending',
    paymentMethod: 'SEPA Instant · 0811',
    trackingId: '1Z 999 AA1 0123 4835 02',
    timeline: {
      processing: 'Dec 1',
      shipped: 'Est. Dec 17',
      outForDelivery: 'Est. Dec 19',
      delivered: 'Est. Dec 21',
    },
    note: 'Awaiting warehouse allocation.',
  },
]
