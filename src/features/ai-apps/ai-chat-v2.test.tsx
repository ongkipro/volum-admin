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

  it('prevents duplicate replies while streaming, supports Stop generating, and retries simulated errors in AI Chat V2', async () => {
    await page.viewport(1280, 800)
    const screen = await render(<AiChatV2 streamStepMs={500} />)

    const input = screen.getByRole('textbox', { name: 'Thread prompt input' })
    await userEvent.fill(input, 'Audit webhook queue retries')
    await userEvent.keyboard('{Enter}{Enter}')

    await expect
      .element(screen.getByRole('button', { name: 'Stop generating' }))
      .toBeVisible()

    await userEvent.fill(input, 'Second prompt blocked while pending')
    await userEvent.keyboard('{Enter}')

    const log = screen.getByRole('log', { name: 'Thread conversation log' })
    await expect
      .element(log.getByText('Second prompt blocked while pending'))
      .not.toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Stop generating' })
    )
    await expect
      .element(screen.getByText('Stopped', { exact: true }))
      .toBeVisible()
    await expect
      .element(screen.getByRole('button', { name: 'Send message' }))
      .toBeVisible()

    await userEvent.click(
      screen.getByRole('button', { name: 'New chat' }).first()
    )
    const freshInput = screen.getByRole('textbox', {
      name: 'Thread prompt input',
    })
    await userEvent.fill(freshInput, '/error simulate offline')
    await userEvent.keyboard('{Enter}')

    await expect.element(screen.getByRole('alert')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Retry reply' }))
    await expect.element(screen.getByRole('alert')).not.toBeInTheDocument()
    await expect
      .element(screen.getByText(/Keep domain state localized/i))
      .toBeVisible()

    const retryLog = screen.getByRole('log', {
      name: 'Thread conversation log',
    })
    const userPromptMatches = await retryLog
      .getByText('/error simulate offline', { exact: true })
      .elements()
    expect(userPromptMatches.length).toBe(1)
  })

  it('isolates a pending reply to its originating thread when switching threads mid-stream', async () => {
    await page.viewport(1280, 800)
    const screen = await render(<AiChatV2 streamStepMs={450} />)

    const input = screen.getByRole('textbox', { name: 'Thread prompt input' })
    await userEvent.fill(input, 'Generate a REST API with Express.js')
    await userEvent.keyboard('{Enter}')

    await expect
      .element(screen.getByRole('button', { name: 'Stop generating' }))
      .toBeVisible()

    const sidebar = screen.getByRole('complementary', {
      name: 'AI chat history sidebar',
    })
    await expect.element(sidebar.getByTitle('Generating reply')).toBeVisible()

    // Switch to another thread while Thread A is still streaming
    await userEvent.click(
      sidebar.getByRole('button', { name: 'Flexbox vs CSS Grid', exact: true })
    )
    await expect
      .element(
        screen.getByText(/With CSS Grid, you can achieve the same centering/i)
      )
      .toBeVisible()
    await expect
      .element(screen.getByRole('button', { name: 'Send message' }))
      .toBeVisible()
    await expect
      .element(screen.getByText(/Generating demo response/i))
      .not.toBeInTheDocument()

    // Wait for background stream on Thread A to finish, then switch back to Thread A
    await expect
      .element(sidebar.getByTitle('Generating reply'))
      .not.toBeInTheDocument()

    await userEvent.click(
      sidebar.getByRole('button', {
        name: 'Generate a REST API with Express.js',
        exact: true,
      })
    )
    await expect
      .element(screen.getByText(/lightweight Express\.js REST endpoint/i))
      .toBeVisible()
  })

  it('returns focus to the Open chats trigger on mobile drawer Escape and selection close', async () => {
    await page.viewport(390, 844)
    const screen = await render(<AiChatV2 />)

    const openChatsBtn = screen.getByRole('button', { name: 'Open chats' })
    await userEvent.click(openChatsBtn)
    const drawer = screen.getByRole('dialog', { name: 'AI chat history' })
    await expect.element(drawer).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.element(drawer).not.toBeInTheDocument()
    await expect.element(openChatsBtn).toHaveFocus()

    await userEvent.click(openChatsBtn)
    const reopenedDrawer = screen.getByRole('dialog', {
      name: 'AI chat history',
    })
    await expect.element(reopenedDrawer).toBeVisible()
    await userEvent.click(
      reopenedDrawer.getByRole('button', {
        name: 'Something I learned today',
        exact: true,
      })
    )
    await expect.element(reopenedDrawer).not.toBeInTheDocument()
    await expect.element(openChatsBtn).toHaveFocus()
  })
})
