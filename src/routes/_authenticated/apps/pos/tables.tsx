import { createFileRoute } from '@tanstack/react-router'
import { PosTablesApp } from '@/features/pos/pos-tables'

export const Route = createFileRoute('/_authenticated/apps/pos/tables')({
  component: PosTablesApp,
})
