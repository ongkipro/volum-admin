import { createFileRoute } from '@tanstack/react-router'
import { SocialMediaApp } from '@/features/productivity/social-media'

export const Route = createFileRoute('/_authenticated/apps/social-media')({
  component: SocialMediaApp,
})
