import { createFileRoute } from '@tanstack/react-router'
import { TablePricing } from '@/features/pricing/table-pricing'

export const Route = createFileRoute('/_authenticated/pages/pricing/table')({
  component: TablePricing,
})
