import { createFileRoute } from '@tanstack/react-router'
import { PaymentDashboard } from '@/features/payment/dashboard'

export const Route = createFileRoute('/_authenticated/dashboards/payment/')({
  component: PaymentDashboard,
})
