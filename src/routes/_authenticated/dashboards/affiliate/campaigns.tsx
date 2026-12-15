import { createFileRoute } from '@tanstack/react-router'
import { AffiliateCampaigns } from '@/features/affiliate/campaigns'

export const Route = createFileRoute(
  '/_authenticated/dashboards/affiliate/campaigns'
)({
  component: AffiliateCampaigns,
})
