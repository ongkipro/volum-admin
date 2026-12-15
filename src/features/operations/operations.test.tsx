import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { CrmDashboard } from './crm-dashboard'
import { FinanceDashboard } from './finance-dashboard'
import { HrDashboard } from './hr-dashboard'
import { SalesDashboard } from './sales-dashboard'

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
  })

  it('approves pending time-off requests on HrDashboard', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<HrDashboard />)

    await expect
      .element(screen.getByRole('heading', { name: 'People & HR Operations' }))
      .toBeInTheDocument()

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
  })
})
