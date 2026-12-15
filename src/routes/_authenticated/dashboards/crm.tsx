import { createFileRoute } from '@tanstack/react-router'
import { CrmDashboard } from '@/features/operations/crm-dashboard'

export const Route = createFileRoute('/_authenticated/dashboards/crm')({
  component: CrmDashboard,
})
