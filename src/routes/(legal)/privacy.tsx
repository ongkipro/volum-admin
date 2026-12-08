import { createFileRoute } from '@tanstack/react-router'
import { LegalDocument } from '@/features/legal/legal-document'

export const Route = createFileRoute('/(legal)/privacy')({
  component: PrivacyPage,
})

const privacySections = [
  {
    heading: '1. Browser-local preferences',
    body: 'This reference application stores UI preferences such as theme, font, reading direction, and sidebar layout in browser cookies or local state on your device.',
  },
  {
    heading: '2. No production data collection',
    body: 'Demo forms, tables, chat messages, and mock sign-in flows stay client-side and do not transmit customer records to an operational backend. Do not enter real secrets or personal customer data into demo pages.',
  },
  {
    heading: '3. Optional authentication providers',
    body: 'If you enable the optional Clerk integration via VITE_CLERK_PUBLISHABLE_KEY, authentication requests are governed by your configured Clerk instance and your production privacy policy.',
  },
]

// eslint-disable-next-line react-refresh/only-export-components
function PrivacyPage() {
  return (
    <LegalDocument
      title='Privacy Policy'
      summary='Reference privacy notice linked from volum-admin authentication screens.'
      siblingLink={{ to: '/terms', label: 'Terms of Service' }}
      sections={privacySections}
    />
  )
}
