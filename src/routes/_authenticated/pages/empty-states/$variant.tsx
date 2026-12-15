import { createFileRoute } from '@tanstack/react-router'
import { EmptyStatesGallery } from '@/features/empty-states'

export const Route = createFileRoute(
  '/_authenticated/pages/empty-states/$variant'
)({
  component: function EmptyStateRouteComponent() {
    const { variant } = Route.useParams()
    return <EmptyStatesGallery variant={variant} />
  },
})
