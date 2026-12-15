import { createFileRoute } from '@tanstack/react-router'
import { LogisticsLiveMap } from '@/features/logistics/logistics-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/logistics/live-map'
)({
  component: LogisticsLiveMap,
})
