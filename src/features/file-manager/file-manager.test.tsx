import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { FileManagerDashboard } from './dashboard'
import { FileExplorerApp } from './explorer'

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    Link: ({
      to,
      children,
      ...rest
    }: {
      to?: string
      children?: React.ReactNode
    } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a href={typeof to === 'string' ? to : '#'} {...rest}>
        {children}
      </a>
    ),
  }
})

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

describe('File Manager Dashboard & Files Explorer', () => {
  it('renders category cards, segmented storage bar, upload tabs, and filters/modifies recent files', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<FileManagerDashboard />)

    await expect
      .element(screen.getByRole('heading', { name: 'File Manager' }))
      .toBeVisible()
    await expect
      .element(screen.getByText('1,232 GB used of 2 TB (60%)'))
      .toBeVisible()
    await expect
      .element(screen.getByText('project-proposal.docx'))
      .toBeVisible()

    // Switch User Upload Activity period tab
    await userEvent.click(screen.getByRole('tab', { name: '7 Days' }))
    await expect
      .element(screen.getByRole('tab', { name: '7 Days' }))
      .toHaveAttribute('data-state', 'active')

    // Filter Recently Uploaded Files via Videos "View more" button
    await userEvent.click(
      screen.getByRole('button', { name: 'View more Videos' })
    )
    await expect.element(screen.getByText('product-video.mp4')).toBeVisible()
    await expect
      .element(screen.getByText('project-proposal.docx'))
      .not.toBeInTheDocument()

    // Clear category filter
    await userEvent.click(
      screen.getByRole('button', { name: 'Clear category filter' })
    )
    await expect
      .element(screen.getByText('project-proposal.docx'))
      .toBeVisible()

    // Demo upload via dialog
    await userEvent.click(screen.getByRole('button', { name: 'Upload' }))
    await userEvent.fill(
      screen.getByLabelText('Demo filename'),
      'q4-launch-assets.pdf'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Add upload' }))
    await expect.element(screen.getByText('q4-launch-assets.pdf')).toBeVisible()

    // Delete newly added file via row actions menu
    await userEvent.click(
      screen.getByRole('button', { name: 'Actions for q4-launch-assets.pdf' })
    )
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))
    await expect
      .element(screen.getByText('q4-launch-assets.pdf'))
      .not.toBeInTheDocument()
  })

  it('creates folders, navigates breadcrumbs, opens details inspector, and toggles Grid view in Files Explorer', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<FileExplorerApp />)

    await expect
      .element(screen.getByRole('heading', { name: 'Files' }))
      .toBeVisible()
    await expect.element(screen.getByText('2.4 GB of 50 GB')).toBeVisible()
    await expect.element(screen.getByText('15 items · 2.4 GB')).toBeVisible()

    // Create new folder, enter it, and navigate back via My files breadcrumb
    await userEvent.click(screen.getByRole('button', { name: 'New folder' }))
    await userEvent.fill(screen.getByLabelText('Folder name'), 'Wave3 Specs')
    await userEvent.click(screen.getByRole('button', { name: 'Create' }))

    await expect
      .element(screen.getByRole('button', { name: 'Wave3 Specs', exact: true }))
      .toBeVisible()
    await userEvent.click(
      screen.getByRole('button', { name: 'Wave3 Specs', exact: true })
    )
    await expect.element(screen.getByText('Empty folder')).toBeVisible()

    await userEvent.click(
      screen.getByRole('button', { name: 'My files', exact: true })
    )
    await expect
      .element(screen.getByRole('button', { name: 'Wave3 Specs', exact: true }))
      .toBeVisible()

    // Open inspector for Brand style guide.pdf and toggle Link sharing
    await userEvent.click(
      screen.getByRole('button', { name: 'Brand style guide.pdf', exact: true })
    )
    const inspector = screen.getByRole('complementary', {
      name: 'File details inspector',
    })
    await expect.element(inspector).toBeVisible()
    const sharingSwitch = screen.getByRole('switch', { name: 'Link sharing' })
    await expect.element(sharingSwitch).toHaveAttribute('data-state', 'checked')
    await userEvent.click(sharingSwitch)
    await expect
      .element(sharingSwitch)
      .toHaveAttribute('data-state', 'unchecked')
    await userEvent.click(
      screen.getByRole('button', { name: 'Close inspector' })
    )
    await expect.element(inspector).not.toBeInTheDocument()

    // Switch to Grid view and verify item selection & actions menu
    await userEvent.click(screen.getByRole('button', { name: 'Grid view' }))
    await expect
      .element(screen.getByRole('checkbox', { name: 'Select Design' }))
      .toBeVisible()
    await expect
      .element(screen.getByRole('button', { name: 'Actions for Design' }))
      .toBeVisible()
  })
})
