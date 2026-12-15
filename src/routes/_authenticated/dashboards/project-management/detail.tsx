import { createFileRoute } from '@tanstack/react-router'
import { ProjectManagementDetail } from '@/features/project-management/detail'

export const Route = createFileRoute(
  '/_authenticated/dashboards/project-management/detail'
)({
  component: ProjectManagementDetail,
})
