import { createFileRoute } from '@tanstack/react-router'
import { ProjectManagementReports } from '@/features/project-management/reports'

export const Route = createFileRoute(
  '/_authenticated/dashboards/project-management/reports'
)({
  component: ProjectManagementReports,
})
