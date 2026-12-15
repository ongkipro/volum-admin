import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { NotificationsCenter } from './index'

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useLocation: () => ({ href: '/pages/notifications' }),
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

describe('NotificationsCenter', () => {
  it('filters unread items, accepts a request, and marks all read', async () => {
    const screen = await render(<NotificationsCenter />)

    await userEvent.click(screen.getByRole('tab', { name: /Unread \(4\)/i }))
    await expect
      .element(screen.getByText('Access request: Billing Editor'))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText('Ticket completed: #TK-4890'))
      .not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Accept' }))
    await expect
      .element(screen.getByRole('tab', { name: /Unread \(3\)/i }))
      .toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: /Mark all as read/i })
    )
    await expect
      .element(screen.getByRole('tab', { name: /Unread \(0\)/i }))
      .toBeInTheDocument()
  })

  it('reaches Inbox zero after archiving all items and restores demo notifications', async () => {
    const screen = await render(<NotificationsCenter />)

    for (let i = 0; i < 12; i += 1) {
      const triggers = screen.getByRole('button', { name: /^Actions for / })
      if (triggers.elements().length === 0) break
      await userEvent.click(triggers.first())
      await userEvent.click(screen.getByRole('menuitem', { name: 'Archive' }))
    }

    await expect.element(screen.getByText('Inbox zero')).toBeInTheDocument()
    await userEvent.click(
      screen.getByRole('button', { name: 'Restore demo notifications' })
    )
    await expect
      .element(screen.getByRole('tab', { name: /Unread \(4\)/i }))
      .toBeInTheDocument()
  })
})
