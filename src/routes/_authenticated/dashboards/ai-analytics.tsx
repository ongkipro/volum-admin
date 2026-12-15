import { createFileRoute } from '@tanstack/react-router'
import { AiAnalyticsDashboard } from '@/features/verticals/analytics-suite'

export const Route = createFileRoute('/_authenticated/dashboards/ai-analytics')(
  {
    component: AiAnalyticsDashboard,
  }
)
