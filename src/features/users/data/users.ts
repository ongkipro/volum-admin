import { type User } from './schema'

const firstNames = [
  'Olivia',
  'Jackson',
  'Isabella',
  'William',
  'Sofia',
  'Liam',
  'Maya',
  'Noah',
  'Nadia',
  'Ethan',
  'Chloe',
  'Lucas',
  'Rina',
  'Daniel',
  'Amira',
  'Owen',
  'Siti',
  'Hendra',
  'Grace',
  'Farhan',
] as const

const lastNames = [
  'Martin',
  'Lee',
  'Nguyen',
  'Kim',
  'Davis',
  'Patel',
  'Santoso',
  'Chen',
  'Rahman',
  'Brooks',
  'Wijaya',
  'Morales',
  'Tanaka',
  'Hartono',
  'Bennett',
] as const

const statuses = ['active', 'inactive', 'invited', 'suspended'] as const
const roles = ['superadmin', 'admin', 'cashier', 'manager'] as const
const plans = ['Basic', 'Team', 'Enterprise'] as const
const countries = [
  'Portugal',
  'Mexico',
  'Brazil',
  'Poland',
  'Indonesia',
  'France',
  'Peru',
  'Japan',
  'Germany',
  'United States',
] as const

const BASE_CREATED_MS = Date.UTC(2025, 6, 1, 8, 0, 0)
const DAY_MS = 24 * 60 * 60 * 1000

export const users: User[] = Array.from({ length: 100 }, (_, index) => {
  const firstName = firstNames[index % firstNames.length]
  const lastName =
    lastNames[
      (index + Math.floor(index / firstNames.length) * 3) % lastNames.length
    ]
  const suffix = Math.floor(index / firstNames.length)
  const handleSuffix = suffix === 0 ? '' : `${suffix + 1}`
  const username = `${firstName.toLowerCase()}_${lastName.toLowerCase()}${handleSuffix}`
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${handleSuffix}@example.com`
  const phoneTail = String(1000000 + index * 7919).slice(-7)
  const createdAt = new Date(BASE_CREATED_MS + index * DAY_MS)
  const updatedAt = new Date(createdAt.getTime() + ((index % 10) + 1) * DAY_MS)

  return {
    id: `usr-${String(index + 1).padStart(4, '0')}`,
    firstName,
    lastName,
    username,
    email,
    phoneNumber: `+1-555-${phoneTail.slice(0, 3)}-${phoneTail.slice(3)}`,
    status: statuses[index % statuses.length],
    role: roles[(index * 3 + 1) % roles.length],
    plan: plans[index % plans.length],
    country: countries[index % countries.length],
    createdAt,
    updatedAt,
  }
})
