import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { AcademyCourseDetail } from '@/features/academy/academy-suite'
import { RealEstateFilter } from '@/features/real-estate/real-estate-suite'
import { WebsiteAnalyticsDashboard } from '@/features/verticals/analytics-suite'
import { HospitalManagementDashboard } from '@/features/verticals/hospital-dashboard'

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

vi.mock('@tanstack/react-router', async () => {
  const actual = await vi.importActual<typeof import('@tanstack/react-router')>(
    '@tanstack/react-router'
  )
  return {
    ...actual,
    Link: ({
      children,
      to,
      ...props
    }: {
      children: React.ReactNode
      to?: string
      className?: string
    }) => (
      <a href={typeof to === 'string' ? to : '#'} {...props}>
        {children}
      </a>
    ),
  }
})

describe('Vertical dashboards and Academy/Real Estate suites', () => {
  it('filters Website Analytics landing paths and switches metric series', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<WebsiteAnalyticsDashboard />)

    await expect
      .element(screen.getByRole('heading', { name: 'Website Analytics' }))
      .toBeInTheDocument()

    await userEvent.click(screen.getByRole('tab', { name: 'Conversions' }))
    await expect
      .element(screen.getByText('Daily Goal Conversions'))
      .toBeVisible()

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Filter landing pages' }),
      'api-keys'
    )
    await expect.element(screen.getByText('/docs/api-keys')).toBeVisible()
  })

  it('renders corrected Hospital dispensary wording and supports shift notes', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<HospitalManagementDashboard />)

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'New team note' }),
      'Audit infusion pump inventory'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Add note' }))
    await expect
      .element(screen.getByText('Audit infusion pump inventory'))
      .toBeVisible()

    await userEvent.click(screen.getByRole('tab', { name: 'Shift Logs' }))
    await expect
      .element(screen.getByText(/automated dispensers/i))
      .toBeVisible()
  })

  it('toggles Academy curriculum modules and updates course completion progress', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<AcademyCourseDetail />)

    await expect
      .element(screen.getByText(/Completion Progress \(40%\)/))
      .toBeVisible()

    await userEvent.click(screen.getByText('Keyboard focus rings & ARIA roles'))
    await expect
      .element(screen.getByText(/Completion Progress \(60%\)/))
      .toBeVisible()
  })

  it('filters Real Estate Explorer inventory by property type', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<RealEstateFilter />)

    await expect
      .element(screen.getByText('The Mercer Penthouse 12A'))
      .toBeVisible()

    await userEvent.click(screen.getByRole('checkbox', { name: 'Villa' }))
    await expect.element(screen.getByText('742 Evergreen Villa')).toBeVisible()
  })
})
