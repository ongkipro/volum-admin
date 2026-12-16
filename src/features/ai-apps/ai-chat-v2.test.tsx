import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { AiChatV2 } from './ai-chat-v2'

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

describe('AI Chat V2 Workspace', () => {
  it('supports starter mode prompt submission, auto-titling, thread switching, and new chat on desktop', async () => {
    await page.viewport(1280, 800)
    const screen = await render(<AiChatV2 />)

    await expect
      .element(
        screen.getByRole('heading', { name: 'Good evening, Demo Admin' })
      )
      .toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Summary' }))
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }))

    await expect.element(screen.getByText(/Structured analysis/i)).toBeVisible()

    const sidebar = screen.getByRole('complementary', {
      name: 'AI chat history sidebar',
    })
    await userEvent.click(
      sidebar.getByRole('button', { name: 'Flexbox vs CSS Grid', exact: true })
    )
    await expect
      .element(
        screen.getByText(/With CSS Grid, you can achieve the same centering/i)
      )
      .toBeVisible()
    await expect
      .element(screen.getByRole('button', { name: 'Copy code' }).first())
      .toBeVisible()

    const feedbackBtn = screen
      .getByRole('button', { name: 'Good response' })
      .first()
    await userEvent.click(feedbackBtn)
    await expect.element(feedbackBtn).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(
      screen.getByRole('button', { name: 'New chat' }).first()
    )
    await expect
      .element(
        screen.getByRole('heading', { name: 'Good evening, Demo Admin' })
      )
      .toBeInTheDocument()
  })

  it('opens mobile thread drawer sheet on narrow viewports', async () => {
    await page.viewport(390, 844)
    const screen = await render(<AiChatV2 />)

    await userEvent.click(screen.getByRole('button', { name: 'Open chats' }))
    const drawer = screen.getByRole('dialog', { name: 'AI chat history' })
    await expect.element(drawer).toBeVisible()

    await userEvent.click(
      drawer.getByRole('button', {
        name: 'Something I learned today',
        exact: true,
      })
    )
    await expect.element(drawer).not.toBeInTheDocument()
    await expect
      .element(screen.getByText(/Express QRIS\/Apple Pay shortcuts/i))
      .toBeVisible()
  })
})
