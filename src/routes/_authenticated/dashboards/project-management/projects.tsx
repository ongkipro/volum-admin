import { createFileRoute } from '@tanstack/react-router'
import { ProjectManagementList } from '@/features/project-management/projects'

export const Route = createFileRoute(
  '/_authenticated/dashboards/project-management/projects'
)({
  component: ProjectManagementList,
})
