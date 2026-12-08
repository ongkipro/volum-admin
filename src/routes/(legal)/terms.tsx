import { createFileRoute } from '@tanstack/react-router'
import { LegalDocument } from '@/features/legal/legal-document'

export const Route = createFileRoute('/(legal)/terms')({
  component: TermsPage,
})

const termsSections = [
  {
    heading: '1. Reference scope',
    body: 'volum-admin is a reusable admin interface reference built with demo fixtures. Ordinary screens and sample actions run in the browser without server-side authorization or operational persistence.',
  },
  {
    heading: '2. Operational responsibilities',
    body: 'Before using this interface for live business operations, your organization must supply server-enforced authentication, role-based access control, tenant isolation, audit logging, and binding terms of service.',
  },
  {
    heading: '3. Demo data & third-party providers',
    body: 'Sample metrics, users, tasks, integrations, and conversations are fictional. Optional Clerk routes remain inactive unless your deployment explicitly configures a publishable key.',
  },
]

// eslint-disable-next-line react-refresh/only-export-components
function TermsPage() {
  return (
    <LegalDocument
      title='Terms of Service'
      summary='Reference legal route linked from volum-admin authentication screens.'
      siblingLink={{ to: '/privacy', label: 'Privacy Policy' }}
      sections={termsSections}
    />
  )
}
