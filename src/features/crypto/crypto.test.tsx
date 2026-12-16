import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { CryptoDashboard } from './index'

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

describe('CryptoDashboard', () => {
  it('renders all 5 reference cards, initial $46,200 balances, 5 wallets, and 6 initial activities', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<CryptoDashboard />)

    await expect
      .element(screen.getByRole('heading', { name: 'Crypto Dashboard' }))
      .toBeVisible()
    await expect.element(screen.getByText('Overview')).toBeVisible()
    await expect.element(screen.getByText('Digital Wallets')).toBeVisible()
    await expect.element(screen.getByText('5 connected wallets')).toBeVisible()
    await expect
      .element(screen.getByText('Trading', { exact: true }))
      .toBeVisible()
    await expect.element(screen.getByText('Recent Activities')).toBeVisible()
    await expect.element(screen.getByText('Portfolio Value')).toBeVisible()

    // Initial $46,200 figures and 6 recent activities
    await expect.element(screen.getByText('$46,200').first()).toBeVisible()
    await expect.element(screen.getByText('1.2500 ETH')).toBeVisible()
    await expect.element(screen.getByText('420.00 TON')).toBeVisible()
    await expect
      .element(screen.getByText('Aug 18, 2024 · 02:18 PM'))
      .not.toBeInTheDocument()
  })

  it('switches Portfolio Value range tabs and updates deltas and breakdown metrics', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<CryptoDashboard />)

    await expect.element(screen.getByText('+11.63%')).toBeVisible()
    await expect.element(screen.getByText('$6,250')).toBeVisible()

    await userEvent.click(screen.getByRole('tab', { name: '2M' }))
    await expect.element(screen.getByText('+8.56%')).toBeVisible()
    await expect.element(screen.getByText('$11,400')).toBeVisible()

    await userEvent.click(screen.getByRole('tab', { name: '6M' }))
    await expect.element(screen.getByText('+13.67%')).toBeVisible()
    await expect.element(screen.getByText('$28,900')).toBeVisible()

    await userEvent.click(screen.getByRole('tab', { name: 'Max' }))
    await expect.element(screen.getByText('+49.13%')).toBeVisible()
    await expect.element(screen.getByText('$62,556')).toBeVisible()
  })

  it('selects coin in Trading when clicking a Digital Wallet card', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<CryptoDashboard />)

    await userEvent.click(
      screen.getByRole('button', { name: /Ethereum Wallet/i })
    )

    await expect
      .element(screen.getByRole('combobox', { name: 'Coin' }))
      .toHaveTextContent('Ethereum/ETH')
    await expect
      .element(screen.getByRole('textbox', { name: 'Amount (ETH)' }))
      .toHaveValue('0.159053')
  })

  it('converts amounts bidirectionally, switches Buy/Sell CTA, validates errors, and prepends submitted orders', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<CryptoDashboard />)

    const btcInput = screen.getByRole('textbox', { name: 'Amount (BTC)' })
    const usdInput = screen.getByRole('textbox', { name: 'Amount (USD)' })

    await userEvent.clear(usdInput)
    await userEvent.fill(usdInput, '9240')
    await expect.element(btcInput).toHaveValue('0.200000')

    await userEvent.clear(btcInput)
    await userEvent.fill(btcInput, '0.1')
    await expect.element(usdInput).toHaveValue('4620.00')

    await userEvent.click(screen.getByRole('tab', { name: 'Sell' }))
    await expect
      .element(screen.getByRole('button', { name: 'Place Offer' }))
      .toBeVisible()

    await userEvent.clear(usdInput)
    await userEvent.fill(usdInput, '0')
    await userEvent.click(screen.getByRole('button', { name: 'Place Offer' }))
    await expect
      .element(screen.getByRole('alert'))
      .toHaveTextContent('Enter an order amount greater than 0.')

    await userEvent.click(screen.getByRole('tab', { name: 'Buy' }))
    await userEvent.clear(btcInput)
    await userEvent.fill(btcInput, '0.1')
    await expect
      .element(screen.getByRole('button', { name: 'Make Payment' }))
      .toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'Make Payment' }))
    await expect.element(screen.getByText('151')).toBeVisible()
    await expect
      .element(screen.getByText('Just now · Demo trade'))
      .toBeVisible()
  })

  it('opens View all dialogs for Digital Wallets and Recent Activities with filtering and Escape close', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<CryptoDashboard />)

    await userEvent.click(
      screen.getByRole('button', { name: 'View all' }).first()
    )
    await expect
      .element(screen.getByRole('dialog', { name: 'All Digital Wallets' }))
      .toBeVisible()

    // Click Trade for Solana (4th wallet row)
    await userEvent.click(screen.getByRole('button', { name: 'Trade' }).nth(3))
    await expect
      .element(screen.getByRole('dialog', { name: 'All Digital Wallets' }))
      .not.toBeInTheDocument()
    await expect
      .element(screen.getByRole('combobox', { name: 'Coin' }))
      .toHaveTextContent('Solana/SOL')

    await userEvent.click(
      screen.getByRole('button', { name: 'View all' }).nth(1)
    )
    const activitiesDialog = screen.getByRole('dialog', {
      name: 'All Recent Activities',
    })
    await expect.element(activitiesDialog).toBeVisible()

    await userEvent.click(activitiesDialog.getByRole('tab', { name: 'Sell' }))
    await expect.element(activitiesDialog.getByText('Dogecoin')).toBeVisible()
    await expect
      .element(activitiesDialog.getByText('Ethereum'))
      .not.toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    await expect.element(activitiesDialog).not.toBeInTheDocument()
  })
})
