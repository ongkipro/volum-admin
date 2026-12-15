import { createFileRoute } from '@tanstack/react-router'
import { NotificationsCenter } from '@/features/notifications'

export const Route = createFileRoute('/_authenticated/pages/notifications')({
  component: NotificationsCenter,
})
