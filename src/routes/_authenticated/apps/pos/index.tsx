import { createFileRoute } from '@tanstack/react-router'
import { PosMenuApp } from '@/features/pos/pos-menu'

export const Route = createFileRoute('/_authenticated/apps/pos/')({
  component: PosMenuApp,
})
