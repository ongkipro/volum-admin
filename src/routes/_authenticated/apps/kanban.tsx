import { createFileRoute } from '@tanstack/react-router'
import { KanbanApp } from '@/features/productivity/kanban'

export const Route = createFileRoute('/_authenticated/apps/kanban')({
  component: KanbanApp,
})
