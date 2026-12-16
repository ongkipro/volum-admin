import { createFileRoute } from '@tanstack/react-router'
import { CryptoDashboard } from '@/features/crypto'

export const Route = createFileRoute('/_authenticated/dashboards/crypto')({
  component: CryptoDashboard,
})
