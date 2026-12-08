import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { DataState } from './data-state'

describe('DataState', () => {
  it('renders an accessible loading status with skeletons', async () => {
    const { getByRole } = await render(
      <DataState variant='loading' title='Loading orders' skeletonRows={3} />
    )

    await expect
      .element(getByRole('status', { name: 'Loading orders' }))
      .toBeInTheDocument()
  })

  it('renders filtered-empty state and triggers reset action', async () => {
    const onReset = vi.fn()
    const { getByText, getByRole } = await render(
      <DataState variant='filtered-empty' onAction={onReset} />
    )

    await expect.element(getByText('No matching results')).toBeInTheDocument()
    await userEvent.click(getByRole('button', { name: 'Reset filters' }))
    expect(onReset).toHaveBeenCalledOnce()
  })

  it('renders error state as an alert with retry callback', async () => {
    const onRetry = vi.fn()
    const { getByRole } = await render(
      <DataState
        variant='error'
        description='Request timed out.'
        onAction={onRetry}
      />
    )

    await expect.element(getByRole('alert')).toBeInTheDocument()
    await userEvent.click(getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('renders forbidden state without action button when none is provided', async () => {
    const { getByText } = await render(<DataState variant='forbidden' />)

    await expect.element(getByText('Access denied')).toBeInTheDocument()
  })
})
