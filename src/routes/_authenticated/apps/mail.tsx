import { createFileRoute } from '@tanstack/react-router'
import { MailApp } from '@/features/productivity/mail'

export const Route = createFileRoute('/_authenticated/apps/mail')({
  component: MailApp,
})
