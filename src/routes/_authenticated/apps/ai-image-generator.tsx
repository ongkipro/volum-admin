import { createFileRoute } from '@tanstack/react-router'
import { AiImageGenerator } from '@/features/ai-apps/ai-image-generator'

export const Route = createFileRoute('/_authenticated/apps/ai-image-generator')(
  {
    component: AiImageGenerator,
  }
)
