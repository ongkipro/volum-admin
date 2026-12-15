import { createFileRoute } from '@tanstack/react-router'
import { RealEstateList } from '@/features/real-estate/real-estate-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/real-estate/list'
)({
  component: RealEstateList,
})
