import { createFileRoute } from '@tanstack/react-router'
import { HrDashboard } from '@/features/operations/hr-dashboard'

export const Route = createFileRoute('/_authenticated/dashboards/hr')({
  component: HrDashboard,
})
