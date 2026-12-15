import { createFileRoute } from '@tanstack/react-router'
import { WorkflowAutomationApp } from '@/features/productivity/workflow-automation'

export const Route = createFileRoute(
  '/_authenticated/apps/workflow-automation'
)({
  component: WorkflowAutomationApp,
})
