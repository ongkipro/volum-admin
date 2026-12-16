import { createFileRoute } from '@tanstack/react-router'
import { FileManagerDashboard } from '@/features/file-manager/dashboard'

export const Route = createFileRoute('/_authenticated/dashboards/file-manager')(
  {
    component: FileManagerDashboard,
  }
)
