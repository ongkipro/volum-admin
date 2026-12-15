import { createFileRoute } from '@tanstack/react-router'
import { NotesApp } from '@/features/productivity/notes'

export const Route = createFileRoute('/_authenticated/apps/notes')({
  component: NotesApp,
})
