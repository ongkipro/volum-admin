import { createFileRoute } from '@tanstack/react-router'
import { AcademyCourseDetail } from '@/features/academy/academy-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/academy/course-detail'
)({
  validateSearch: (search: Record<string, unknown>) => ({
    courseId: typeof search.courseId === 'string' ? search.courseId : undefined,
  }),
  component: AcademyCourseDetailRoute,
})

// eslint-disable-next-line react-refresh/only-export-components
function AcademyCourseDetailRoute() {
  const { courseId } = Route.useSearch()
  return <AcademyCourseDetail courseId={courseId} />
}
