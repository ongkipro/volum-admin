import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { HelpCenter } from './index'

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

describe('HelpCenter', () => {
  it('filters reference topics by search and resets from filtered-empty state', async () => {
    const { getByRole, getByText } = await render(<HelpCenter />)

    await expect
      .element(getByRole('heading', { level: 1, name: 'Help Center' }))
      .toBeInTheDocument()

    const searchInput = getByRole('textbox', { name: 'Search help topics' })
    await userEvent.fill(searchInput, 'Clerk')
    await expect
      .element(getByText('Optional Clerk integration'))
      .toBeInTheDocument()

    await userEvent.fill(searchInput, 'nonexistent-topic-xyz')
    await expect
      .element(getByText('No matching help topics'))
      .toBeInTheDocument()

    await userEvent.click(getByRole('button', { name: 'Reset filters' }))
    await expect.element(getByText('Shell & command menu')).toBeInTheDocument()
  })
})
