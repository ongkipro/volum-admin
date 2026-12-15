import { createFileRoute } from '@tanstack/react-router'
import { AcademyCourseDetail } from '@/features/academy/academy-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/academy/course-detail'
)({
  component: AcademyCourseDetail,
})
