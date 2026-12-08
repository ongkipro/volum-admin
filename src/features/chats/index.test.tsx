import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { Chats } from './index'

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

describe('Chats', () => {
  it('appends demo messages without reloading and supports filtered-empty search', async () => {
    const { getByRole, getByPlaceholder, getByText } = await render(<Chats />)

    await expect.element(getByText('John Doe')).not.toBeInTheDocument()

    await userEvent.click(getByRole('button', { name: /Alex John/i }))

    const composer = getByPlaceholder('Type your messages...')
    await userEvent.fill(composer, 'Checking in on the release.')
    await userEvent.keyboard('{Enter}')

    await expect
      .element(getByText('Checking in on the release.').first())
      .toBeInTheDocument()

    const inboxSearch = getByPlaceholder('Search chat...')
    await userEvent.fill(inboxSearch, 'nobody-matches-this')
    await expect.element(getByText('No matching chats')).toBeInTheDocument()

    await userEvent.click(getByRole('button', { name: 'Clear search' }))
    await expect
      .element(getByRole('button', { name: /Jonas Park/i }))
      .toBeInTheDocument()
  })
})
