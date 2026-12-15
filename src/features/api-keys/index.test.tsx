import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { ApiKeysPage } from './index'

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

describe('ApiKeysPage', () => {
  it('creates an API key, filters by search, and revokes a key', async () => {
    const screen = await render(<ApiKeysPage />)

    await userEvent.click(
      screen.getByRole('button', { name: /Create API Key/i })
    )
    await userEvent.fill(
      screen.getByLabelText('API key name'),
      'Checkout Webhook V2'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Create Key' }))

    await expect
      .element(
        screen.getByRole('cell', { name: 'Checkout Webhook V2', exact: true })
      )
      .toBeInTheDocument()

    const searchInput = screen.getByRole('textbox', {
      name: 'Search API keys',
    })
    await userEvent.fill(searchInput, 'Checkout Webhook V2')
    await expect
      .element(screen.getByText('Production Storefront Key'))
      .not.toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Actions for Checkout Webhook V2' })
    )
    await userEvent.click(screen.getByRole('menuitem', { name: 'Revoke' }))
    await expect
      .element(screen.getByRole('cell', { name: 'Revoked' }))
      .toBeInTheDocument()
  })
})
