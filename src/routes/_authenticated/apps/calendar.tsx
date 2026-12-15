import { createFileRoute } from '@tanstack/react-router'
import { CalendarApp } from '@/features/productivity/calendar'

export const Route = createFileRoute('/_authenticated/apps/calendar')({
  component: CalendarApp,
})
