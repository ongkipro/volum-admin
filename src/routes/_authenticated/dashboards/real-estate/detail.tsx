import { createFileRoute } from '@tanstack/react-router'
import { RealEstateDetail } from '@/features/real-estate/real-estate-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/real-estate/detail'
)({
  component: RealEstateDetail,
})
