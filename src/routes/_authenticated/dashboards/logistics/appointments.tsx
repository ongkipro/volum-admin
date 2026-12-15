import { createFileRoute } from '@tanstack/react-router'
import { LogisticsAppointments } from '@/features/logistics/logistics-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/logistics/appointments'
)({
  component: LogisticsAppointments,
})
