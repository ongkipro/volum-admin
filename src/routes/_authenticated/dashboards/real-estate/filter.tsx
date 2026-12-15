import { createFileRoute } from '@tanstack/react-router'
import { RealEstateFilter } from '@/features/real-estate/real-estate-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/real-estate/filter'
)({
  component: RealEstateFilter,
})
