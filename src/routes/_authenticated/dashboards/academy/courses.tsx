import { createFileRoute } from '@tanstack/react-router'
import { AcademyCourses } from '@/features/academy/academy-suite'

export const Route = createFileRoute(
  '/_authenticated/dashboards/academy/courses'
)({
  component: AcademyCourses,
})
