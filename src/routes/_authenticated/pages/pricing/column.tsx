import { createFileRoute } from '@tanstack/react-router'
import { ColumnPricing } from '@/features/pricing/column-pricing'

export const Route = createFileRoute('/_authenticated/pages/pricing/column')({
  component: ColumnPricing,
})
