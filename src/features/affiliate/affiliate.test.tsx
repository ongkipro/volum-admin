import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { AffiliateCampaigns } from './campaigns'
import { AffiliateConversions } from './conversions'
import { AffiliateLinks } from './links'

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

describe('Affiliate suite', () => {
  it('creates a new tracking link and renders it in the table', async () => {
    const screen = await render(<AffiliateLinks />)

    await userEvent.click(
      screen.getByRole('button', { name: 'New tracking link' })
    )
    await userEvent.fill(
      screen.getByLabelText('Link label'),
      'Winter Audio Launch'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Create link' }))

    await expect
      .element(screen.getByText('Winter Audio Launch'))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText('https://go.volum.dev/r/winter-audio-launch'))
      .toBeInTheDocument()
  })

  it('filters campaigns by search query and resets cleanly', async () => {
    const screen = await render(<AffiliateCampaigns />)

    const search = screen.getByRole('textbox', {
      name: 'Search affiliate campaigns',
    })
    await userEvent.fill(search, 'CloudPulse')
    await expect
      .element(screen.getByText('CloudPulse Monitoring'))
      .toBeInTheDocument()

    await userEvent.fill(search, 'nonexistent-brand-99')
    await expect
      .element(screen.getByText('No matching campaigns'))
      .toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Show all' }))
    await expect
      .element(screen.getByText('Volum Audio Pro'))
      .toBeInTheDocument()
  })

  it('updates commission summary when switching time window in AffiliateConversions', async () => {
    const screen = await render(<AffiliateConversions />)

    await userEvent.click(screen.getByRole('tab', { name: '90d' }))
    await expect
      .element(screen.getByText('Accrued Commission (90d)'))
      .toBeInTheDocument()
  })

  it('renders AffiliateCampaigns without horizontal overflow on 390px mobile', async () => {
    await page.viewport(390, 844)
    const screen = await render(<AffiliateCampaigns />)

    await expect
      .element(screen.getByRole('heading', { name: 'Campaigns' }))
      .toBeVisible()
    await expect
      .element(screen.getByRole('tab', { name: /All /i }))
      .toBeVisible()
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth
    )
  })
})
