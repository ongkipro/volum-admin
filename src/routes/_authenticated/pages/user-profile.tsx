import { createFileRoute } from '@tanstack/react-router'
import { ProfileV2 } from '@/features/profiles/profile-v2'

export const Route = createFileRoute('/_authenticated/pages/user-profile')({
  component: ProfileV2,
})
