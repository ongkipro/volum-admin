import { createFileRoute } from '@tanstack/react-router'
import { LogisticsFleet } from '@/features/logistics/logistics-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/logistics/fleet'
)({
  component: LogisticsFleet,
})
