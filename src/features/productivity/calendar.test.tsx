import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { CalendarApp } from './calendar'

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

describe('Event Calendar', () => {
  it('renders December 2026 calendar, overflow popover, view switcher, and create/edit event flows', async () => {
    await page.viewport(1280, 860)
    const screen = await render(<CalendarApp />)

    await expect
      .element(screen.getByRole('heading', { name: 'December 2026' }))
      .toBeInTheDocument()

    // Dec 20 overflow popover shows extra seeded events
    await userEvent.click(screen.getByRole('button', { name: '+ 2 more' }))
    await expect
      .element(
        screen.getByRole('button', { name: /2pm Review contracts/i }).last()
      )
      .toBeVisible()
    await userEvent.keyboard('{Escape}')

    // Switch across Week -> Day -> Agenda -> Month
    await userEvent.click(
      screen.getByRole('combobox', { name: 'Calendar view' })
    )
    await userEvent.click(screen.getByRole('option', { name: /Week \(W\)/i }))
    await expect
      .element(screen.getByRole('heading', { name: /Dec 13 – Dec 19, 2026/i }))
      .toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('combobox', { name: 'Calendar view' })
    )
    await userEvent.click(screen.getByRole('option', { name: /Agenda \(A\)/i }))
    await expect
      .element(screen.getByText('Quarterly Budget Review'))
      .toBeVisible()

    // Create a new event via New event sheet
    await userEvent.click(screen.getByRole('button', { name: 'New event' }))
    await userEvent.fill(
      screen.getByLabelText('Title'),
      'Year-End Retrospective'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Save Event' }))

    await expect
      .element(screen.getByText('Year-End Retrospective'))
      .toBeVisible()

    // Edit newly created event from Agenda view
    await userEvent.click(
      screen.getByRole('button', { name: 'Edit Year-End Retrospective' })
    )
    await userEvent.fill(
      screen.getByLabelText('Title'),
      'Q4 Architecture Retrospective'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Save Event' }))

    await expect
      .element(screen.getByText('Q4 Architecture Retrospective'))
      .toBeVisible()
  })
})
