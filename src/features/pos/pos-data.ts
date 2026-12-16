export type PosCategory = 'All' | 'Coffee' | 'Bakery' | 'Meals' | 'Drinks'

export type PosMenuItem = {
  id: string
  name: string
  category: Exclude<PosCategory, 'All'>
  price: number
  sku: string
  calories?: number
  image?: string
}

const POS_CATEGORY_IMAGES: Record<Exclude<PosCategory, 'All'>, string> = {
  Coffee: '/images/pos/flat-white.jpg',
  Bakery: '/images/pos/croissant.jpg',
  Meals: '/images/pos/poke-bowl.jpg',
  Drinks: '/images/pos/matcha-tonic.jpg',
}

export function getPosItemImage(
  item: Pick<PosMenuItem, 'id' | 'category' | 'image'>
): string {
  if (item.image) return item.image
  return POS_CATEGORY_IMAGES[item.category]
}

export const INITIAL_POS_MENU: PosMenuItem[] = [
  {
    id: 'pos-1',
    name: 'Oat Milk Flat White',
    category: 'Coffee',
    price: 4.5,
    sku: 'CAF-01',
    calories: 140,
    image: '/images/pos/flat-white.jpg',
  },
  {
    id: 'pos-2',
    name: 'Single Origin Cold Brew',
    category: 'Coffee',
    price: 5.25,
    sku: 'CAF-02',
    calories: 15,
    image: '/images/pos/cold-brew.jpg',
  },
  {
    id: 'pos-3',
    name: 'Almond Butter Croissant',
    category: 'Bakery',
    price: 4.75,
    sku: 'BAK-01',
    calories: 380,
    image: '/images/pos/croissant.jpg',
  },
  {
    id: 'pos-4',
    name: 'Cardamom Morning Bun',
    category: 'Bakery',
    price: 4.25,
    sku: 'BAK-02',
    calories: 340,
    image: '/images/pos/croissant.jpg',
  },
  {
    id: 'pos-5',
    name: 'Roasted Salmon Poke Bowl',
    category: 'Meals',
    price: 14.5,
    sku: 'MEL-01',
    calories: 610,
    image: '/images/pos/poke-bowl.jpg',
  },
  {
    id: 'pos-6',
    name: 'Sourdough Avocado Toast',
    category: 'Meals',
    price: 11.0,
    sku: 'MEL-02',
    calories: 420,
    image: '/images/pos/avocado-toast.jpg',
  },
  {
    id: 'pos-7',
    name: 'Matcha Tonic Sparkling',
    category: 'Drinks',
    price: 5.5,
    sku: 'DRK-01',
    calories: 95,
    image: '/images/pos/matcha-tonic.jpg',
  },
  {
    id: 'pos-8',
    name: 'Yuzu Cold Press',
    category: 'Drinks',
    price: 6.0,
    sku: 'DRK-02',
    calories: 80,
    image: '/images/pos/cold-brew.jpg',
  },
  {
    id: 'pos-9',
    name: 'Kyoto Ceremonial Latte',
    category: 'Coffee',
    price: 5.75,
    sku: 'CAF-03',
    calories: 165,
    image: '/images/pos/matcha-tonic.jpg',
  },
  {
    id: 'pos-10',
    name: 'Cortado Double Shot',
    category: 'Coffee',
    price: 4.0,
    sku: 'CAF-04',
    calories: 65,
    image: '/images/pos/flat-white.jpg',
  },
  {
    id: 'pos-11',
    name: 'Pistachio Financier',
    category: 'Bakery',
    price: 3.95,
    sku: 'BAK-03',
    calories: 245,
    image: '/images/pos/croissant.jpg',
  },
  {
    id: 'pos-12',
    name: 'Sea Salt Focaccia Slice',
    category: 'Bakery',
    price: 4.5,
    sku: 'BAK-04',
    calories: 290,
    image: '/images/social/pizza.jpg',
  },
  {
    id: 'pos-13',
    name: 'Truffle Mushroom Melt',
    category: 'Meals',
    price: 13.25,
    sku: 'MEL-03',
    calories: 560,
    image: '/images/pos/avocado-toast.jpg',
  },
  {
    id: 'pos-14',
    name: 'Harvest Quinoa Salad',
    category: 'Meals',
    price: 12.0,
    sku: 'MEL-04',
    calories: 470,
    image: '/images/pos/poke-bowl.jpg',
  },
  {
    id: 'pos-15',
    name: 'Hibiscus Ginger Spritz',
    category: 'Drinks',
    price: 5.25,
    sku: 'DRK-03',
    calories: 70,
    image: '/images/pos/matcha-tonic.jpg',
  },
  {
    id: 'pos-16',
    name: 'Craft Cola Botanical',
    category: 'Drinks',
    price: 4.5,
    sku: 'DRK-04',
    calories: 110,
    image: '/images/pos/cold-brew.jpg',
  },
  {
    id: 'pos-17',
    name: 'Brown Sugar Shaken Espresso',
    category: 'Coffee',
    price: 5.5,
    sku: 'CAF-05',
    calories: 150,
    image: '/images/pos/cold-brew.jpg',
  },
  {
    id: 'pos-18',
    name: 'Smoked Turkey Ciabatta',
    category: 'Meals',
    price: 12.75,
    sku: 'MEL-05',
    calories: 530,
    image: '/images/social/pizza.jpg',
  },
]

export type PosTableStatus = 'available' | 'occupied' | 'reserved'
export type PosFloorZone =
  | 'Main Floor'
  | 'Second Floor'
  | 'Patio'
  | 'Bar Counter'

export type PosFloorTable = {
  id: string
  label: string
  floor: PosFloorZone
  seats: number
  status: PosTableStatus
  guest?: string
  ticketTotal?: number
}

export const INITIAL_POS_TABLES: PosFloorTable[] = [
  {
    id: 't-01',
    label: 'T-01',
    floor: 'Main Floor',
    seats: 2,
    status: 'occupied',
    guest: 'Walk-in #14',
    ticketTotal: 28.5,
  },
  {
    id: 't-02',
    label: 'T-02',
    floor: 'Main Floor',
    seats: 4,
    status: 'available',
  },
  {
    id: 't-03',
    label: 'T-03',
    floor: 'Main Floor',
    seats: 4,
    status: 'reserved',
    guest: 'Nadia K. (19:00)',
  },
  {
    id: 't-04',
    label: 'T-04',
    floor: 'Main Floor',
    seats: 6,
    status: 'occupied',
    guest: 'Table Party',
    ticketTotal: 74.25,
  },
  {
    id: 't-05',
    label: 'T-05',
    floor: 'Main Floor',
    seats: 2,
    status: 'available',
  },
  {
    id: 't-06',
    label: 'T-06',
    floor: 'Second Floor',
    seats: 4,
    status: 'available',
  },
  {
    id: 't-07',
    label: 'T-07',
    floor: 'Second Floor',
    seats: 8,
    status: 'reserved',
    guest: 'Studio Team',
  },
  {
    id: 't-08',
    label: 'T-08',
    floor: 'Second Floor',
    seats: 2,
    status: 'occupied',
    guest: 'Jonas P.',
    ticketTotal: 16.5,
  },
  { id: 't-09', label: 'P-01', floor: 'Patio', seats: 4, status: 'available' },
  {
    id: 't-10',
    label: 'P-02',
    floor: 'Patio',
    seats: 4,
    status: 'occupied',
    guest: 'Sofia A.',
    ticketTotal: 34.0,
  },
  {
    id: 't-11',
    label: 'B-01',
    floor: 'Bar Counter',
    seats: 2,
    status: 'occupied',
    guest: 'Solo Espresso #4',
    ticketTotal: 10.25,
  },
  {
    id: 't-12',
    label: 'B-02',
    floor: 'Bar Counter',
    seats: 2,
    status: 'available',
  },
]
