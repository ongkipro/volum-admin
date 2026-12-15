import { createFileRoute } from '@tanstack/react-router'
import { LogisticsShipments } from '@/features/logistics/logistics-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/logistics/shipments'
)({
  component: LogisticsShipments,
})
