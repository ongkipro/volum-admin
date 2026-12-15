import { createFileRoute } from '@tanstack/react-router'
import { WebsiteAnalyticsDashboard } from '@/features/verticals/analytics-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/website-analytics'
)({
  component: WebsiteAnalyticsDashboard,
})
