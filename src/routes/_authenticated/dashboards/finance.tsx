import { createFileRoute } from '@tanstack/react-router'
import { FinanceDashboard } from '@/features/operations/finance-dashboard'

export const Route = createFileRoute('/_authenticated/dashboards/finance')({
  component: FinanceDashboard,
})
