import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { OrderDetail } from './order-detail'
import { OrdersList } from './orders-list'

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    Link: ({
      to,
      params,
      children,
      ...rest
    }: {
      to?: string
      params?: Record<string, string>
      children?: React.ReactNode
    } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
      let href = typeof to === 'string' ? to : '#'
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          href = href.replace(`$${k}`, v)
        }
      }
      return (
        <a href={href} {...rest}>
          {children}
        </a>
      )
    },
  }
})

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

describe('E-commerce Orders List & Order Detail', () => {
  it('renders divided KPI strip, 15 orders across 2 pages with studio thumbnails, Filters popover, and Create order modal', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<OrdersList />)

    await expect
      .element(screen.getByRole('heading', { name: 'Orders' }))
      .toBeVisible()
    await expect.element(screen.getByText('15', { exact: true })).toBeVisible()
    await expect.element(screen.getByText('ORD-4821')).toBeVisible()

    // Check product thumbnail image rendered inside table
    const firstThumb = screen
      .getByRole('img', { name: 'Studio Wireless ANC Headphones' })
      .first()
    await expect
      .element(firstThumb)
      .toHaveAttribute('src', '/images/products/headphones.jpg')

    // Switch tab to Cancelled and confirm Refund row is visible
    await userEvent.click(screen.getByRole('tab', { name: 'Cancelled' }))
    await expect.element(screen.getByText('Hannah Lindqvist')).toBeVisible()
    await userEvent.click(screen.getByRole('tab', { name: 'All' }))

    // Use Filters popover to search for Nadia Kusuma
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Search orders' }),
      'Nadia'
    )
    await expect.element(screen.getByText('ORD-4822')).toBeVisible()
    await expect.element(screen.getByText('ORD-4821')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    await expect.element(screen.getByText('ORD-4821')).toBeVisible()

    // Create manual order via modal
    await userEvent.click(screen.getByRole('button', { name: 'Create order' }))
    await userEvent.fill(screen.getByLabelText('Customer name'), 'Rina Wijaya')
    await userEvent.click(
      screen.getByRole('button', { name: 'Create order' }).last()
    )
    await expect.element(screen.getByText('Rina Wijaya')).toBeVisible()
  })

  it('resets pagination when filtering from page 2, guards zero-match page count, and returns focus on Escape', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<OrdersList />)

    await userEvent.click(screen.getByRole('button', { name: 'Go to page 2' }))
    await expect
      .element(screen.getByRole('button', { name: 'Go to page 2' }))
      .toHaveAttribute('aria-current', 'page')

    // Filter to a single matching order from page 2 and confirm reset to page 1
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Search orders' }),
      'Nadia'
    )
    await expect
      .element(screen.getByRole('button', { name: 'Go to page 1' }))
      .toHaveAttribute('aria-current', 'page')
    await expect
      .element(screen.getByRole('button', { name: 'Go to page 2' }))
      .not.toBeInTheDocument()
    await expect.element(screen.getByText('ORD-4822')).toBeVisible()

    // Zero-match filter should render filtered-empty state without "Page 1 of 0"
    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Search orders' }),
      'NO_MATCHING_ORDER_ZZZ'
    )
    await expect.element(screen.getByText('No matching orders')).toBeVisible()
    await expect
      .element(screen.getByText('Page 1 of 0'))
      .not.toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Show all orders' })
    )
    await expect.element(screen.getByText('ORD-4821')).toBeVisible()

    // Escape from Create order modal returns keyboard focus to trigger button
    const createTrigger = screen.getByRole('button', { name: 'Create order' })
    await userEvent.click(createTrigger)
    await expect.element(screen.getByRole('dialog')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(createTrigger).toHaveFocus()
  })

  it('renders Order Detail header, connected 4-step Delivery status timeline, items with thumbnails, summary, and Edit modal', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<OrderDetail orderId='ORD-4821' />)

    await expect
      .element(screen.getByRole('heading', { name: 'Order ORD-4821' }))
      .toBeVisible()
    await expect
      .element(screen.getByText(/Placed on Dec 14, 2026/))
      .toBeVisible()

    const timeline = screen.getByRole('list', {
      name: 'Delivery status timeline',
    })
    await expect.element(timeline).toBeVisible()
    await expect.element(screen.getByText('Out for delivery')).toBeVisible()

    await expect.element(screen.getByText('Visa ending in 4242')).toBeVisible()
    await expect.element(screen.getByText('-$10.00')).toBeVisible()
    await expect.element(screen.getByText('$351.00')).toBeVisible()

    const itemImg = screen.getByRole('img', {
      name: 'Studio Wireless ANC Headphones',
    })
    await expect
      .element(itemImg)
      .toHaveAttribute('src', '/images/products/headphones.jpg')

    // Open Edit modal and update shipping address
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }))
    await userEvent.fill(
      screen.getByLabelText('Shipping address'),
      '88 Market St, San Francisco, CA 94111'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await expect
      .element(screen.getByText('88 Market St, San Francisco, CA 94111'))
      .toBeVisible()
  })
})
