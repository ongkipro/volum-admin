import { createFileRoute } from '@tanstack/react-router'
import { SalesDashboard } from '@/features/operations/sales-dashboard'

export const Route = createFileRoute('/_authenticated/dashboards/sales')({
  component: SalesDashboard,
})
