import { createFileRoute } from '@tanstack/react-router'
import { AnalyticsWidgetsGallery } from '@/features/widgets/analytics-widgets'

export const Route = createFileRoute('/_authenticated/widgets/analytics')({
  component: AnalyticsWidgetsGallery,
})
