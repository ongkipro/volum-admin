import { createFileRoute } from '@tanstack/react-router'
import { AffiliateOverview } from '@/features/affiliate/overview'

export const Route = createFileRoute('/_authenticated/dashboards/affiliate/')({
  component: AffiliateOverview,
})
