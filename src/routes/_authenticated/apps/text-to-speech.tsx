import { createFileRoute } from '@tanstack/react-router'
import { TextToSpeechApp } from '@/features/ai-apps/text-to-speech'

export const Route = createFileRoute('/_authenticated/apps/text-to-speech')({
  component: TextToSpeechApp,
})
