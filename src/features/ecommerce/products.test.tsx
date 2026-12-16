import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { EcommerceDashboard } from './dashboard'
import { ProductCreate } from './product-create'
import { ProductDetail } from './product-detail'
import { ProductsList } from './products-list'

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

describe('E-commerce Products suite', () => {
  it('filters catalog by query and resets from filtered-empty state', async () => {
    const screen = await render(<ProductsList />)

    const search = screen.getByRole('textbox', { name: 'Search products' })
    await userEvent.fill(search, 'Headphones')
    await expect
      .element(screen.getByText('Studio Wireless ANC Headphones'))
      .toBeInTheDocument()

    await userEvent.fill(search, 'nonexistent-sku-xyz')
    await expect
      .element(screen.getByText('No matching products'))
      .toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    await expect
      .element(screen.getByText('Minimal Aluminum Laptop Stand'))
      .toBeInTheDocument()
  })

  it('validates product creation and allows adding dynamic variants', async () => {
    const screen = await render(<ProductCreate />)

    await expect
      .element(screen.getByRole('img', { name: 'studio-hero.jpg' }))
      .toBeInTheDocument()

    await userEvent.fill(screen.getByLabelText('Base price (USD)'), 'abc')
    await userEvent.click(screen.getByRole('button', { name: 'Publish' }))
    await expect
      .element(screen.getByText('Product name is required.'))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText('Enter a valid positive price.'))
      .toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Add variant' }))
    await expect
      .element(screen.getByRole('button', { name: 'Remove variant 2' }))
      .toBeInTheDocument()
  })

  it('renders expanded reviews and Chalk/Slate color switches in ProductDetail', async () => {
    const screen = await render(<ProductDetail productId='prod-01' />)

    await userEvent.click(screen.getByRole('button', { name: 'Chalk' }))
    await expect
      .element(screen.getByRole('button', { name: 'Chalk' }))
      .toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Load more (2 more)' })
    )
    await expect.element(screen.getByText('Nadia Kusuma')).toBeInTheDocument()
    await expect
      .element(screen.getByRole('button', { name: 'Show fewer' }))
      .toBeInTheDocument()
  })

  it('switches Returning Rate period and filters Recent Orders in EcommerceDashboard', async () => {
    const screen = await render(<EcommerceDashboard />)

    await expect.element(screen.getByText('$184,920')).toBeInTheDocument()
    await expect.element(screen.getByText('$42,379')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('tab', { name: 'Month' }))
    await expect.element(screen.getByText('$14,820')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('tab', { name: 'Week' }))
    await expect.element(screen.getByText('$3,940')).toBeInTheDocument()

    const orderSearch = screen.getByRole('textbox', {
      name: 'Filter recent orders',
    })
    await userEvent.fill(orderSearch, 'Kenneth')
    await expect
      .element(screen.getByText('Kenneth Thompson'))
      .toBeInTheDocument()
  })
})
