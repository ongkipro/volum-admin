import { createFileRoute } from '@tanstack/react-router'
import { CryptoDashboard } from '@/features/verticals/analytics-suite'

export const Route = createFileRoute('/_authenticated/dashboards/crypto')({
  component: CryptoDashboard,
})
