import { createFileRoute } from '@tanstack/react-router'
import { AffiliateConversions } from '@/features/affiliate/conversions'

export const Route = createFileRoute(
  '/_authenticated/dashboards/affiliate/conversions'
)({
  component: AffiliateConversions,
})
