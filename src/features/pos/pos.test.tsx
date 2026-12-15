import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { PosMenuApp } from './pos-menu'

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

describe('POS Register', () => {
  it('adds items, increments quantity, calculates tax/total, and clears cart on order', async () => {
    const screen = await render(<PosMenuApp />)

    await userEvent.click(screen.getByText('Oat Milk Flat White'))
    const orderRegion = screen.getByRole('region', { name: 'Current order' })
    await expect.element(orderRegion.getByText('$4.95')).toBeInTheDocument()
    await expect
      .element(screen.getByRole('button', { name: 'View Order' }))
      .toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Increase quantity for Oat Milk Flat White',
      })
    )
    await expect.element(orderRegion.getByText('$9.90')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Place Order' }))
    await expect
      .element(
        screen.getByText('Select menu items on the left to start an order.')
      )
      .toBeInTheDocument()
  })
})
