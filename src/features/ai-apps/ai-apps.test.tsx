import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { FitnessWidgetsGallery } from '../widgets/fitness-widgets'
import { AiChatV1 } from './ai-chat-v1'
import { AiImageGenerator } from './ai-image-generator'
import { TextToSpeechApp } from './text-to-speech'

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    Link: ({
      children,
      to,
      className,
      ...rest
    }: {
      children?: React.ReactNode
      to: string
      className?: string
    }) => (
      <a href={to} className={className} {...rest}>
        {children}
      </a>
    ),
  }
})

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

describe('AI Apps & Widgets suites', () => {
  it('submits an AI prompt and starter code prompt in AI Chat V1 with rich markdown and feedback controls', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<AiChatV1 />)

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'AI prompt input' }),
      'Summarize release health metrics'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Send prompt' }))

    await expect
      .element(
        screen.getByText('Summarize release health metrics', { exact: true })
      )
      .toBeInTheDocument()
    await expect
      .element(screen.getByText(/Keep domain state localized/i))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText('Volum Pro 2.5', { exact: true }).last())
      .toBeInTheDocument()

    const thumbsUp = screen
      .getByRole('button', { name: 'Good response' })
      .first()
    await userEvent.click(thumbsUp)
    await expect.element(thumbsUp).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    await userEvent.click(
      screen.getByRole('button', {
        name: 'Generate a REST API with Express.js',
      })
    )
    await expect
      .element(screen.getByRole('button', { name: 'Copy code' }))
      .toBeVisible()
  })

  it('prevents duplicate replies while streaming, stops mid-stream, and retries simulated errors in AI Chat V1', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<AiChatV1 streamStepMs={500} />)

    const input = screen.getByRole('textbox', { name: 'AI prompt input' })
    await userEvent.fill(input, 'Review deployment checklist')
    await userEvent.keyboard('{Enter}{Enter}')

    await expect
      .element(screen.getByRole('button', { name: 'Stop generating' }))
      .toBeVisible()

    // Trying to submit again while pending should be ignored
    await userEvent.fill(input, 'Second prompt blocked while pending')
    await userEvent.keyboard('{Enter}')
    const log = screen.getByRole('log', { name: 'AI conversation log' })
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
      .element(screen.getByRole('button', { name: 'Send prompt' }))
      .toBeVisible()

    const userTurns = await screen
      .getByText('Review deployment checklist', { exact: true })
      .elements()
    expect(userTurns.length).toBe(1)

    // Simulated transport error renders visible alert and Retry recovers without duplicating user turn
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    await userEvent.fill(input, '/error simulate timeout')
    await userEvent.keyboard('{Enter}')

    await expect.element(screen.getByRole('alert')).toBeVisible()
    await expect
      .element(screen.getByText(/Simulated demo transport error/i))
      .toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'Retry reply' }))
    await expect.element(screen.getByRole('alert')).not.toBeInTheDocument()
    await expect
      .element(screen.getByText(/Keep domain state localized/i))
      .toBeVisible()

    const retriedUserTurns = await screen
      .getByText('/error simulate timeout', { exact: true })
      .elements()
    expect(retriedUserTurns.length).toBe(1)
  })

  it('tracks character count and appends a generated clip in Text to Speech', async () => {
    const screen = await render(<TextToSpeechApp />)

    const textarea = screen.getByRole('textbox', {
      name: 'Speech synthesis script',
    })
    await userEvent.fill(textarea, 'Short audio studio verification script.')
    await expect
      .element(screen.getByText('39 / 5,000 characters'))
      .toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Generate speech' })
    )
    await userEvent.click(screen.getByRole('tab', { name: /History/i }))
    await expect
      .element(
        screen.getByText('Short audio studio verification', { exact: true })
      )
      .toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    await expect
      .element(screen.getByRole('button', { name: 'Generate speech' }))
      .toBeDisabled()
  })

  it('shows Favorites count and renders aspect-accurate frames in AI Image Generator', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<AiImageGenerator />)

    await expect
      .element(screen.getByRole('tab', { name: 'Favorites (5)' }))
      .toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: '9:16' }))
    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Prompt', exact: true }),
      'Tall vertical studio monolith'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Generate' }))

    const generatedSvg = screen
      .getByRole('img', {
        name: 'Tall vertical studio monolith',
      })
      .first()
    await expect.element(generatedSvg).toHaveClass(/aspect-\[9\/16\]/)
  })

  it('adds a new workout item in Fitness Widgets', async () => {
    const screen = await render(<FitnessWidgetsGallery />)

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Add workout session' }),
      'Evening Rowing 2000m'
    )
    await userEvent.keyboard('{Tab}')
    const addBtn = screen.getByText("Today's Workouts")
    await expect.element(addBtn).toBeInTheDocument()
    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Core Stability & Mobility (20m)' })
    )
    await expect
      .element(
        screen.getByRole('checkbox', {
          name: 'Core Stability & Mobility (20m)',
        })
      )
      .toBeChecked()
  })
})
