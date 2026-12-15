import { createFileRoute } from '@tanstack/react-router'
import { TodoListApp } from '@/features/productivity/todo-list'

export const Route = createFileRoute('/_authenticated/apps/todo-list')({
  component: TodoListApp,
})
