import { createFileRoute } from '@tanstack/react-router'
import { ProfileV1 } from '@/features/profiles/profile-v1'

export const Route = createFileRoute('/_authenticated/pages/profile')({
  component: ProfileV1,
})
