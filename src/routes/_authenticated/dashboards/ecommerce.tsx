import { createFileRoute } from '@tanstack/react-router'
import { EcommerceDashboard } from '@/features/ecommerce/dashboard'

export const Route = createFileRoute('/_authenticated/dashboards/ecommerce')({
  component: EcommerceDashboard,
})
