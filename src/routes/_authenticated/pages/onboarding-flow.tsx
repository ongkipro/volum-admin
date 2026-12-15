import { createFileRoute } from '@tanstack/react-router'
import { OnboardingFlow } from '@/features/onboarding'

export const Route = createFileRoute('/_authenticated/pages/onboarding-flow')({
  component: OnboardingFlow,
})
