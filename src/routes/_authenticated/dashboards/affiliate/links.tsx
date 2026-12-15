import { createFileRoute } from '@tanstack/react-router'
import { AffiliateLinks } from '@/features/affiliate/links'

export const Route = createFileRoute(
  '/_authenticated/dashboards/affiliate/links'
)({
  component: AffiliateLinks,
})
