import { createFileRoute } from '@tanstack/react-router'
import { HotelOverview } from '@/features/hotel/hotel-suite'

export const Route = createFileRoute('/_authenticated/dashboards/hotel/')({
  component: HotelOverview,
})
