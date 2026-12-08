import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { SidebarProvider } from '@/components/ui/sidebar'
import { NavUser } from './nav-user'

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useLocation: () => ({ href: '/' }),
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

describe('NavUser', () => {
  it('opens user menu with settings links and omits Upgrade to Pro', async () => {
    const { getByRole, getByText } = await render(
      <SidebarProvider>
        <NavUser
          user={{
            name: 'Demo Admin',
            email: 'demo@example.com',
            avatar: '',
          }}
        />
      </SidebarProvider>
    )

    await userEvent.click(getByRole('button', { name: /Demo Admin/i }))

    await expect
      .element(getByRole('menuitem', { name: 'Account' }))
      .toBeVisible()
    await expect
      .element(getByRole('menuitem', { name: 'Sign out' }))
      .toBeVisible()
    await expect.element(getByText('Upgrade to Pro')).not.toBeInTheDocument()
  })
})
