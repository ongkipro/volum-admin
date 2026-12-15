import { createFileRoute } from '@tanstack/react-router'
import { HospitalManagementDashboard } from '@/features/verticals/hospital-dashboard'

export const Route = createFileRoute(
  '/_authenticated/dashboards/hospital-management'
)({
  component: HospitalManagementDashboard,
})
