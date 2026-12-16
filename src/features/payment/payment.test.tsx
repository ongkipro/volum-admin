import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { PaymentDashboard } from './dashboard'
import { PaymentTransactions } from './transactions'

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    Link: ({
      to,
      children,
      ...rest
    }: {
      to?: string
      children?: React.ReactNode
    } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a href={typeof to === 'string' ? to : '#'} {...rest}>
        {children}
      </a>
    ),
  }
})

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

describe('Payment Dashboard & Transactions suite', () => {
  it('renders Balances overview, switches Latest/Upcoming transactions, and converts FX funds', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<PaymentDashboard />)

    await expect
      .element(screen.getByRole('heading', { name: 'Balances' }))
      .toBeVisible()
    await expect
      .element(screen.getByText('Withdrawal to JP Morgan Chase (1133)'))
      .toBeVisible()

    // Switch to Upcoming transactions tab
    await userEvent.click(screen.getByRole('tab', { name: 'Upcoming' }))
    await expect
      .element(screen.getByText('December Team Payroll Run'))
      .toBeVisible()

    // Convert EUR -> USD via Convert dialog and confirm EUR balance decrements
    await userEvent.click(screen.getByRole('button', { name: 'Convert' }))
    await userEvent.fill(screen.getByLabelText('Amount (EUR)'), '1000')
    await userEvent.click(
      screen.getByRole('button', { name: 'Confirm conversion' })
    )
    await expect.element(screen.getByText('67,410.15')).toBeVisible()
  })

  it('filters Transactions ledger by tab/Filters popover and opens inspect modal', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<PaymentTransactions />)

    await expect
      .element(screen.getByRole('heading', { name: 'Transactions' }))
      .toBeVisible()
    await expect.element(screen.getByText('Payment from Stripe')).toBeVisible()

    await userEvent.click(screen.getByRole('tab', { name: 'Upcoming' }))
    await expect
      .element(screen.getByText('EU Marketplace Escrow Release'))
      .toBeVisible()

    await userEvent.click(screen.getByRole('tab', { name: 'Latest' }))
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Search transactions' }),
      'Paddle'
    )
    await expect.element(screen.getByText('Payment from Paddle')).toBeVisible()
    await expect
      .element(screen.getByText('Payment from Stripe'))
      .not.toBeInTheDocument()

    const menuTrigger = screen.getByRole('button', {
      name: 'Open menu for TXN-9017',
    })
    await userEvent.click(menuTrigger)
    await userEvent.click(
      screen.getByRole('menuitem', { name: 'Inspect details' })
    )
    await expect
      .element(screen.getByRole('heading', { name: 'Transaction TXN-9017' }))
      .toBeVisible()

    // Closing dialog with Escape returns focus to row action button and allows subsequent zero-match filtering
    await userEvent.keyboard('{Escape}')
    await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(menuTrigger).toHaveFocus()

    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Search transactions' }),
      'NO_MATCH_TXN_ZZZ'
    )
    await expect
      .element(screen.getByText('No matching transactions'))
      .toBeVisible()
    await expect
      .element(screen.getByText('Page 1 of 0'))
      .not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    await expect.element(screen.getByText('Payment from Stripe')).toBeVisible()
  })
})
