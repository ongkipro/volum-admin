import { createFileRoute } from '@tanstack/react-router'
import { FileExplorerApp } from '@/features/file-manager/explorer'

export const Route = createFileRoute('/_authenticated/apps/file-manager')({
  component: FileExplorerApp,
})
