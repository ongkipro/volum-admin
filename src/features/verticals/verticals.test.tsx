import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { AcademyCourseDetail } from '@/features/academy/academy-suite'
import { HotelBookings, HotelOverview } from '@/features/hotel/hotel-suite'
import {
  LogisticsFleet,
  LogisticsLiveMap,
  LogisticsOverview,
} from '@/features/logistics/logistics-suite'
import {
  RealEstateDetail,
  RealEstateFilter,
  RealEstateList,
} from '@/features/real-estate/real-estate-suite'
import {
  AiAnalyticsDashboard,
  WebsiteAnalyticsDashboard,
} from '@/features/verticals/analytics-suite'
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
      search: _search,
      ...props
    }: {
      children: React.ReactNode
      to?: string
      search?: Record<string, unknown>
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

  it('switches AI Analytics periods and filters member attribution rows', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<AiAnalyticsDashboard />)

    await expect.element(screen.getByText('114.1M')).toBeVisible()
    await userEvent.click(screen.getByRole('tab', { name: '30D' }))
    await expect.element(screen.getByText('468.4M')).toBeVisible()

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Filter AI member usage' }),
      'Jonas'
    )
    await expect.element(screen.getByText('Jonas Park')).toBeVisible()
    await expect
      .element(screen.getByText('Nadia Kusuma'))
      .not.toBeInTheDocument()
  })

  it('renders corrected Hospital dispensary wording, procedures table, and note validation', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<HospitalManagementDashboard />)

    await expect
      .element(screen.getByText('Patients with Last Procedure'))
      .toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'Add note' }))
    await expect
      .element(screen.getByText('Enter a shift note before saving.'))
      .toBeVisible()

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

  it('renders Logistics Overview active shipments table', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<LogisticsOverview />)

    await expect
      .element(screen.getByText('Active Shipments', { exact: true }))
      .toBeVisible()
    await expect.element(screen.getByText('SHP-8810')).toBeVisible()
  })

  it('syncs Logistics Live Map pins by active status tab', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<LogisticsLiveMap />)

    await expect
      .element(screen.getByText('Volvo FH16 · #104').first())
      .toBeVisible()
    await userEvent.click(screen.getByRole('tab', { name: /Maintenance/ }))
    await expect
      .element(screen.getByText('Scania R500 · #402').first())
      .toBeVisible()
    await expect
      .element(screen.getByText('Volvo FH16 · #104'))
      .not.toBeInTheDocument()
  })

  it('updates Logistics Fleet compliance renewal and resets unmatched vehicle filters', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<LogisticsFleet />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Start renewal' }).first()
    )
    await expect.element(screen.getByText('in-renewal')).toBeVisible()

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Search fleet vehicles' }),
      'zzzz-no-unit'
    )
    await expect.element(screen.getByText('No matching vehicles')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    await expect
      .element(screen.getByText('Volvo FH16 · #104').first())
      .toBeVisible()
  })

  it('validates and creates Hotel Overview reservations cleanly', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<HotelOverview />)

    await userEvent.click(screen.getByRole('button', { name: 'Add booking' }))
    await userEvent.click(
      screen.getByRole('button', { name: 'Confirm booking' })
    )
    await expect
      .element(screen.getByText('Guest name is required.'))
      .toBeVisible()

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Guest name' }),
      'Elena Rostova'
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Confirm booking' })
    )
    await expect.element(screen.getByText('Elena Rostova')).toBeVisible()
  })

  it('opens prefilled interactive Hotel Bookings timeline slots from List view', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<HotelBookings />)

    await userEvent.click(screen.getByRole('button', { name: 'List view' }))
    await userEvent.click(
      screen.getByRole('button', { name: /Chen \(Check-in\)/ }).first()
    )
    await expect
      .element(screen.getByRole('textbox', { name: 'Assign guest / status' }))
      .toHaveValue('Chen (Check-in)')
    await userEvent.keyboard('{Escape}')
  })

  it('toggles Academy curriculum modules and updates course completion progress', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<AcademyCourseDetail />)

    await expect
      .element(screen.getByText(/Completion Progress \(40%\)/))
      .toBeVisible()

    await userEvent.click(
      screen.getByText('Keyboard focus rings & ARIA roles', { exact: true })
    )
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

  it('hydrates dynamic Real Estate Detail by propertyId and validates agent inquiry', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<RealEstateDetail propertyId='prop-2' />)

    await expect
      .element(
        screen.getByRole('heading', {
          name: /The Mercer Penthouse 12A/,
        })
      )
      .toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'Send Message' }))
    await expect
      .element(
        screen.getByText('Enter your contact info and message before sending.')
      )
      .toBeVisible()
  })

  it('preserves custom pageSize 6, handles filtered pagination navigation, and returns focus on Escape in RealEstateList', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<RealEstateList />)

    const rowsPerPage = screen.getByRole('combobox', { name: 'Rows per page' })
    await expect.element(rowsPerPage).toHaveTextContent('6')
    await expect
      .element(screen.getByRole('button', { name: 'Go to page 2' }))
      .toBeVisible()

    // Switch to 10 rows/page, verify custom option 6 remains preserved, then switch back
    await userEvent.click(rowsPerPage)
    await userEvent.click(
      screen.getByRole('option', { name: '10', exact: true })
    )
    await expect.element(rowsPerPage).toHaveTextContent('10')
    await expect
      .element(screen.getByRole('button', { name: 'Go to page 2' }))
      .not.toBeInTheDocument()

    await userEvent.click(rowsPerPage)
    const customOption = screen.getByRole('option', { name: '6', exact: true })
    await expect.element(customOption).toBeVisible()
    await userEvent.click(customOption)
    await expect.element(rowsPerPage).toHaveTextContent('6')

    // Navigate to page 2, then filter to verify page index resets cleanly
    await userEvent.click(screen.getByRole('button', { name: 'Go to page 2' }))
    await expect
      .element(screen.getByRole('button', { name: 'Go to page 2' }))
      .toHaveAttribute('aria-current', 'page')

    const searchInput = screen.getByRole('textbox', {
      name: 'Search property listings',
    })
    await userEvent.fill(searchInput, 'Mercer')
    await expect
      .element(screen.getByRole('button', { name: 'Go to page 1' }))
      .toHaveAttribute('aria-current', 'page')
    await expect
      .element(screen.getByText('The Mercer Penthouse 12A'))
      .toBeVisible()

    // Zero-match filter keeps totalPages >= 1 and avoids "Page 1 of 0"
    await userEvent.fill(searchInput, 'ZZZ_NO_MATCH')
    await expect
      .element(screen.getByText('No matching property listings'))
      .toBeVisible()
    await expect
      .element(screen.getByText('Page 1 of 0'))
      .not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    await expect
      .element(screen.getByRole('button', { name: 'Go to page 2' }))
      .toBeVisible()

    // Opening Add property and pressing Escape restores focus to trigger
    const addTrigger = screen.getByRole('button', { name: 'Add property' })
    await userEvent.click(addTrigger)
    await expect.element(screen.getByRole('dialog')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(addTrigger).toHaveFocus()
  })
})
