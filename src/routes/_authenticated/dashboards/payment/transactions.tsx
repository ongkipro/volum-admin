import { createFileRoute } from '@tanstack/react-router'
import { PaymentTransactions } from '@/features/payment/transactions'

export const Route = createFileRoute(
  '/_authenticated/dashboards/payment/transactions'
)({
  component: PaymentTransactions,
})
