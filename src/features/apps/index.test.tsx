import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { Apps } from './index'

const navigateMock = vi.fn()

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    getRouteApi: () => ({
      useSearch: () => ({ filter: '', type: 'all', sort: 'asc' }),
      useNavigate: () => navigateMock,
    }),
  }
})

vi.mock('@/components/layout/header', () => ({
  Header: ({ children }: { children?: React.ReactNode }) => (
    <header>{children}</header>
  ),
}))
vi.mock('@/components/search', () => ({ Search: () => null }))
vi.mock('@/components/theme-switch', () => ({ ThemeSwitch: () => null }))
vi.mock('@/components/config-drawer', () => ({ ConfigDrawer: () => null }))
vi.mock('@/components/profile-dropdown', () => ({
  ProfileDropdown: () => null,
}))

describe('Apps', () => {
  it('toggles an integration connection button in local demo state', async () => {
    const { getByRole } = await render(<Apps />)

    const firstConnectButton = getByRole('button', { name: 'Connect' }).first()
    await expect
      .element(firstConnectButton)
      .toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(firstConnectButton)

    await expect
      .element(getByRole('button', { name: 'Connected' }).first())
      .toHaveAttribute('aria-pressed', 'true')
  })
})
