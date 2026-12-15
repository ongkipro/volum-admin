import { createFileRoute } from '@tanstack/react-router'
import { RealEstateDetail } from '@/features/real-estate/real-estate-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/real-estate/detail'
)({
  validateSearch: (search: Record<string, unknown>) => ({
    propertyId:
      typeof search.propertyId === 'string' ? search.propertyId : undefined,
  }),
  component: RealEstateDetailRoute,
})

// eslint-disable-next-line react-refresh/only-export-components
function RealEstateDetailRoute() {
  const { propertyId } = Route.useSearch()
  return <RealEstateDetail propertyId={propertyId} />
}
