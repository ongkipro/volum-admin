import { createFileRoute } from '@tanstack/react-router'
import { AiChatV2 } from '@/features/ai-apps/ai-chat-v2'

export const Route = createFileRoute('/_authenticated/apps/ai-chat-v2')({
  component: AiChatV2,
})
