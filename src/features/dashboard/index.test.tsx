import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { SearchProvider } from '@/context/search-provider'
import { ThemeProvider } from '@/context/theme-provider'
import { Dashboard } from './index'

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useLocation: () => ({ href: '/' }),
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

async function renderDashboard() {
  return await render(
    <ThemeProvider>
      <SearchProvider>
        <Dashboard />
      </SearchProvider>
    </ThemeProvider>
  )
}

describe('Dashboard (integration)', () => {
  it('invites a new team member and updates a member role', async () => {
    const screen = await renderDashboard()

    await userEvent.click(screen.getByRole('button', { name: /Invite/i }))
    await userEvent.fill(screen.getByLabelText('Full name'), 'Nadia Kusuma')
    await userEvent.fill(
      screen.getByLabelText('Email address'),
      'nadia@volum.dev'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Send invite' }))

    await expect.element(screen.getByText('Nadia Kusuma')).toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: /Change role for Toby Belhome/i })
    )
    await userEvent.click(screen.getByText('Owner'))

    await expect
      .element(
        screen.getByRole('button', { name: /Change role for Toby Belhome/i })
      )
      .toHaveTextContent('Owner')
  })

  it('appends a quick chat message when sent', async () => {
    const screen = await renderDashboard()

    const chatInput = screen.getByRole('textbox', { name: 'Type your message' })
    await userEvent.fill(chatInput, 'Resetting your verification prompt now.')
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }))

    await expect
      .element(screen.getByText('Resetting your verification prompt now.'))
      .toBeInTheDocument()
  })

  it('filters latest payments and paginates results', async () => {
    const screen = await renderDashboard()

    await expect
      .element(screen.getByText('1 - 8 of 16 payments'))
      .toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    await expect
      .element(screen.getByText('9 - 16 of 16 payments'))
      .toBeInTheDocument()
    await expect.element(screen.getByText('Sofia Almeida')).toBeInTheDocument()

    const filterInput = screen.getByRole('textbox', {
      name: 'Filter payments',
    })
    await userEvent.fill(filterInput, 'Kenneth')
    await expect
      .element(screen.getByText('1 - 1 of 1 payments'))
      .toBeInTheDocument()
  })

  it('switches payment method fields conditionally between Card and PayPal', async () => {
    const screen = await renderDashboard()

    await expect
      .element(screen.getByLabelText('Name on the card'))
      .toBeInTheDocument()

    await userEvent.click(screen.getByText('PayPal'))
    await expect
      .element(screen.getByLabelText('PayPal email'))
      .toBeInTheDocument()
    await expect
      .element(screen.getByLabelText('Name on the card'))
      .not.toBeInTheDocument()
  })
})
