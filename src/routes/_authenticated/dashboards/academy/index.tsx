import { createFileRoute } from '@tanstack/react-router'
import { AcademyOverview } from '@/features/academy/academy-suite'

export const Route = createFileRoute('/_authenticated/dashboards/academy/')({
  component: AcademyOverview,
})
