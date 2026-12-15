import { createFileRoute } from '@tanstack/react-router'
import { SinglePricing } from '@/features/pricing/single-pricing'

export const Route = createFileRoute('/_authenticated/pages/pricing/single')({
  component: SinglePricing,
})
