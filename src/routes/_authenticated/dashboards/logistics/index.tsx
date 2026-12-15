import { createFileRoute } from '@tanstack/react-router'
import { LogisticsOverview } from '@/features/logistics/logistics-suite'

export const Route = createFileRoute('/_authenticated/dashboards/logistics/')({
  component: LogisticsOverview,
})
