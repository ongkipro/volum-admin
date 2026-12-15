import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { MailApp } from './mail'

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

describe('Mail Workspace', () => {
  it('filters folders, categories, unread/search, and switches accounts on desktop', async () => {
    await page.viewport(1280, 800)
    const screen = await render(<MailApp />)

    await expect
      .element(screen.getByRole('heading', { name: 'Inbox' }))
      .toBeInTheDocument()

    // Filter Unread + search + reset
    await userEvent.click(screen.getByRole('tab', { name: 'Unread' }))
    await userEvent.fill(screen.getByLabelText('Search mail'), 'no-such-thread')
    await expect
      .element(screen.getByText('No messages found'))
      .toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    await expect
      .element(screen.getByRole('button', { name: /Nadia Kusuma/i }))
      .toBeVisible()

    // Category filter
    const nav = screen.getByRole('navigation', {
      name: 'Mail folders and categories',
    })
    await userEvent.click(nav.getByRole('button', { name: /Forums/i }))
    await expect
      .element(screen.getByRole('heading', { name: 'Forums' }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('button', { name: /Sofia Almeida/i }))
      .toBeVisible()

    // Switch back to Inbox and change account via Select account
    await userEvent.click(nav.getByRole('button', { name: /Inbox/i }))
    await userEvent.click(
      screen.getByRole('combobox', { name: 'Select account' })
    )
    await userEvent.click(
      screen.getByRole('option', { name: /Operations Desk/i })
    )
    await expect
      .element(screen.getByRole('button', { name: /Jakarta Fleet Dispatch/i }))
      .toBeVisible()
  })

  it('sends quick reply, mutes, snoozes, and composes messages on desktop', async () => {
    await page.viewport(1280, 800)
    const screen = await render(<MailApp />)

    const nav = screen.getByRole('navigation', {
      name: 'Mail folders and categories',
    })
    await userEvent.click(screen.getByRole('button', { name: /Jonas Park/i }))
    await userEvent.fill(
      screen.getByLabelText('Quick reply'),
      'Thanks Jonas, CI build looks fast.'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await expect
      .element(screen.getByText('Thanks Jonas, CI build looks fast.'))
      .toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('switch', { name: 'Mute this thread' })
    )
    await expect.element(screen.getByText('Muted')).toBeInTheDocument()

    // Snooze current message via Snooze popover preset
    await userEvent.click(screen.getByRole('button', { name: 'Snooze' }))
    await userEvent.click(screen.getByRole('button', { name: /^Tomorrow/i }))
    await expect
      .element(nav.getByRole('button', { name: /Snoozed/i }))
      .toBeVisible()

    // Compose a new message and verify it lands in Sent
    await userEvent.click(
      screen.getByRole('button', { name: 'Compose', exact: true })
    )
    const composeDialog = screen.getByRole('dialog', {
      name: 'New email message',
    })
    await userEvent.fill(
      composeDialog.getByLabelText('To'),
      'ops-partner@volum.dev'
    )
    await userEvent.fill(
      composeDialog.getByLabelText('Subject'),
      'Carrier Manifest Confirmation'
    )
    await userEvent.fill(
      composeDialog.getByLabelText('Message'),
      'All dock slots confirmed.'
    )
    await userEvent.click(composeDialog.getByRole('button', { name: 'Send' }))

    await userEvent.click(nav.getByRole('button', { name: /Sent/i }))
    await expect
      .element(
        screen.getByRole('button', { name: /Carrier Manifest Confirmation/i })
      )
      .toBeVisible()
  })

  it('opens mobile folder drawer and bottom message sheet on narrow viewports', async () => {
    await page.viewport(390, 844)
    const screen = await render(<MailApp />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Open mail folders' })
    )
    const drawerNav = screen.getByRole('navigation', {
      name: 'Mail folders and categories',
    })
    await expect.element(drawerNav).toBeVisible()
    await userEvent.click(drawerNav.getByRole('button', { name: /Drafts/i }))
    await expect
      .element(screen.getByRole('heading', { name: 'Drafts' }))
      .toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: /Partner Payout Schedule/i })
    )
    const detailDialog = screen.getByRole('dialog', { name: 'Email message' })
    await expect.element(detailDialog).toBeVisible()
    await expect
      .element(detailDialog.getByText(/finance@volum.dev/i))
      .toBeVisible()

    await userEvent.click(
      detailDialog.getByRole('button', { name: 'Close message' })
    )
    await expect.element(detailDialog).not.toBeInTheDocument()
  })
})
