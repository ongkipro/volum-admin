import { createFileRoute } from '@tanstack/react-router'
import { ProjectManagementOverview } from '@/features/project-management/overview'

export const Route = createFileRoute(
  '/_authenticated/dashboards/project-management/'
)({
  component: ProjectManagementOverview,
})
