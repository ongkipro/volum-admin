import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { CrmDashboard } from './crm-dashboard'
import { FinanceDashboard } from './finance-dashboard'
import { HrDashboard } from './hr-dashboard'
import { SalesDashboard } from './sales-dashboard'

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

describe('Operations executive dashboards (Sales, HR, CRM, Finance)', () => {
  it('switches reporting cadences and device revenue slices on SalesDashboard', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<SalesDashboard />)

    await expect
      .element(screen.getByText('Studio Wireless ANC Headphones'))
      .toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: /Desktop/i }))
    await userEvent.click(screen.getByRole('tab', { name: 'Weekly' }))
    await expect.element(screen.getByText('Total Balance')).toBeVisible()
    await expect
      .element(screen.getByRole('link', { name: 'All products' }))
      .toHaveAttribute('href', '/ecommerce/products')
  })

  it('approves pending time-off requests on HrDashboard', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<HrDashboard />)

    await expect
      .element(screen.getByRole('heading', { name: 'People & HR Operations' }))
      .toBeInTheDocument()
    await expect.element(screen.getByText('Attendance Mix')).toBeVisible()

    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Select Toby Belhome' })
    )
    await expect
      .element(screen.getByRole('button', { name: 'Mark active' }))
      .toBeVisible()

    await userEvent.click(
      screen.getByRole('button', { name: /^Approve leave for /i }).first()
    )
    await expect.element(screen.getByText('approved').first()).toBeVisible()
  })

  it('displays fixed LD-102 contact Claire Evans and opens all reps modal on CrmDashboard', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<CrmDashboard />)

    await expect.element(screen.getByText('Claire Evans')).toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'View all' }))
    await expect.element(screen.getByRole('dialog')).toBeVisible()
  })

  it('searches transactions and opens full ledger modal on FinanceDashboard', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<FinanceDashboard />)

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Search finance transactions' }),
      'Stripe'
    )
    await userEvent.click(screen.getByRole('button', { name: 'View all' }))
    await expect.element(screen.getByText('Full Ledger Snapshot')).toBeVisible()
    await expect
      .element(screen.getByText('AWS Infrastructure').last())
      .toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Close' }).last())

    await userEvent.click(
      screen.getByRole('button', { name: 'View report' }).nth(1)
    )
    await expect
      .element(screen.getByText('Spending Allocation Report'))
      .toBeVisible()
    await expect
      .element(screen.getByText('$28,400 (55% of spend)'))
      .toBeVisible()
  })

  it('avoids horizontal overflow at 768px and preserves pagination/zero-match behavior on HrDashboard', async () => {
    await page.viewport(768, 900)
    const screen = await render(<HrDashboard />)

    await expect
      .element(screen.getByRole('heading', { name: 'People & HR Operations' }))
      .toBeVisible()

    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth
    )

    await expect
      .element(screen.getByRole('combobox', { name: 'Rows per page' }))
      .toHaveTextContent('6')

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Search employee directory' }),
      'ZZZ_NO_EMPLOYEE'
    )
    await expect
      .element(screen.getByText('No matching employees'))
      .toBeVisible()
    await expect
      .element(screen.getByText('Page 1 of 0'))
      .not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Reset search' }))
    await expect.element(screen.getByText('Toby Belhome')).toBeVisible()
  })
})
