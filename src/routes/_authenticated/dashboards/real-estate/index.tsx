import { createFileRoute } from '@tanstack/react-router'
import { RealEstateOverview } from '@/features/real-estate/real-estate-suite'

export const Route = createFileRoute('/_authenticated/dashboards/real-estate/')(
  {
    component: RealEstateOverview,
  }
)
