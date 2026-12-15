import { createFileRoute } from '@tanstack/react-router'
import { AiChatV1 } from '@/features/ai-apps/ai-chat-v1'

export const Route = createFileRoute('/_authenticated/apps/ai-chat')({
  component: AiChatV1,
})
