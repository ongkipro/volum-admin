import { createFileRoute } from '@tanstack/react-router'
import { ProjectManagementDetail } from '@/features/project-management/detail'

export const Route = createFileRoute(
  '/_authenticated/dashboards/project-management/detail'
)({
  validateSearch: (search: Record<string, unknown>) => ({
    projectId:
      typeof search.projectId === 'string' ? search.projectId : undefined,
  }),
  component: ProjectManagementDetailRoute,
})

// eslint-disable-next-line react-refresh/only-export-components
function ProjectManagementDetailRoute() {
  const { projectId } = Route.useSearch()
  return <ProjectManagementDetail projectId={projectId} />
}
