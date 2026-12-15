import { createFileRoute } from '@tanstack/react-router'
import { FitnessWidgetsGallery } from '@/features/widgets/fitness-widgets'

export const Route = createFileRoute('/_authenticated/widgets/fitness')({
  component: FitnessWidgetsGallery,
})
