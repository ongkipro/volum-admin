import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { KanbanApp } from './kanban'

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

describe('Kanban Board', () => {
  it('creates tasks, switches Board/List/Table views, toggles subtasks, and moves columns accessibly', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<KanbanApp />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Add', exact: true })
    )
    await userEvent.click(screen.getByRole('menuitem', { name: 'Add task' }))
    await userEvent.fill(
      screen.getByLabelText('Card title'),
      'Document keyboard shortcuts'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Create card' }))

    await expect
      .element(screen.getByText('Document keyboard shortcuts'))
      .toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Move Document keyboard shortcuts right',
      })
    )

    await expect
      .element(
        screen.getByRole('button', {
          name: 'Move Document keyboard shortcuts left',
        })
      )
      .toBeEnabled()

    // Open Task details Sheet and toggle a subtask
    await userEvent.click(
      screen.getByRole('button', {
        name: 'Integrate Stripe payment gateway',
        exact: true,
      })
    )
    await expect.element(screen.getByText('Task details')).toBeVisible()
    await userEvent.click(
      screen.getByText('Implement checkout session endpoint')
    )
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))

    // Switch List & Table views
    await userEvent.click(screen.getByRole('tab', { name: 'List' }))
    await expect
      .element(screen.getByText('Integrate Stripe payment gateway'))
      .toBeVisible()

    await userEvent.click(screen.getByRole('tab', { name: 'Table' }))
    await expect
      .element(screen.getByRole('table', { name: 'Kanban tasks table' }))
      .toBeVisible()
    await expect
      .element(screen.getByText('Due date', { exact: true }))
      .toBeVisible()

    // Switch back to Board and reorder Backlog column via keyboard ArrowRight
    await userEvent.click(screen.getByRole('tab', { name: 'Board' }))
    const dragBacklogBtn = screen.getByRole('button', {
      name: 'Drag column Backlog',
    })
    await dragBacklogBtn.element().focus()
    await userEvent.keyboard('{ArrowRight}')
    const headings = Array.from(
      document.querySelectorAll('.text-sm.font-semibold')
    ).map((el) => el.textContent?.trim())
    expect(headings.indexOf('In Progress')).toBeLessThan(
      headings.indexOf('Backlog')
    )
  })
})
