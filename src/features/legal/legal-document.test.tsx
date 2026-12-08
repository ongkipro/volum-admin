import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { LegalDocument } from './legal-document'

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

describe('LegalDocument', () => {
  it('renders semantic heading levels, template notice, and navigation links', async () => {
    const { getByRole, getByText } = await render(
      <LegalDocument
        title='Terms of Service'
        summary='Reference terms summary.'
        siblingLink={{ to: '/privacy', label: 'Privacy Policy' }}
        sections={[
          { heading: '1. Reference scope', body: 'Demo fixtures only.' },
        ]}
      />
    )

    await expect
      .element(getByRole('heading', { level: 1, name: 'Terms of Service' }))
      .toBeInTheDocument()
    await expect
      .element(getByRole('heading', { level: 2, name: '1. Reference scope' }))
      .toBeInTheDocument()
    await expect
      .element(getByText(/Reference template only/i))
      .toBeInTheDocument()
    await expect
      .element(getByRole('link', { name: /Back to Sign in/i }))
      .toHaveAttribute('href', '/sign-in')
    await expect
      .element(getByRole('link', { name: 'Privacy Policy' }))
      .toHaveAttribute('href', '/privacy')
  })
})
