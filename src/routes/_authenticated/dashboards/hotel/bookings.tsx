import { createFileRoute } from '@tanstack/react-router'
import { HotelBookings } from '@/features/hotel/hotel-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/hotel/bookings'
)({
  component: HotelBookings,
})
