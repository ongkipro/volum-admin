import { createFileRoute } from '@tanstack/react-router'
import { AffiliatePayouts } from '@/features/affiliate/payouts'

export const Route = createFileRoute(
  '/_authenticated/dashboards/affiliate/payouts'
)({
  component: AffiliatePayouts,
})
