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
