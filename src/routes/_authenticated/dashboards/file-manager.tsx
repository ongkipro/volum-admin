import { createFileRoute } from '@tanstack/react-router'
import { FileManagerDashboard } from '@/features/verticals/analytics-suite'

export const Route = createFileRoute('/_authenticated/dashboards/file-manager')(
  {
    component: FileManagerDashboard,
  }
)
