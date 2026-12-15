import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { FileExplorerApp } from './file-explorer'
import { NotesApp } from './notes'
import { SocialMediaApp } from './social-media'
import { TodoListApp } from './todo-list'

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

describe('Productivity apps Wave 3 interactions', () => {
  it('filters notes by label and creates a new note card', async () => {
    await page.viewport(1280, 860)
    const screen = await render(<NotesApp />)

    await expect.element(screen.getByText('New laptop setup')).toBeVisible()

    await userEvent.click(
      screen.getByRole('button', { name: /Tasks/i }).first()
    )
    await expect.element(screen.getByText('Project milestones')).toBeVisible()

    await userEvent.click(
      screen.getByRole('button', { name: 'Add note' }).first()
    )
    await userEvent.fill(
      screen.getByLabelText('Title'),
      'Q1 Accessibility Checklist'
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Add note' }).last()
    )

    await expect
      .element(screen.getByText('Q1 Accessibility Checklist'))
      .toBeVisible()
  })

  it('filters todos by search and adds a quick todo item', async () => {
    await page.viewport(1280, 860)
    const screen = await render(<TodoListApp />)

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'New todo title' }),
      'Verify Wave 3 Playwright suite'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))

    await expect
      .element(screen.getByText('Verify Wave 3 Playwright suite'))
      .toBeVisible()

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Search todo items' }),
      'Wave 3'
    )
    await expect
      .element(screen.getByText('Verify Wave 3 Playwright suite'))
      .toBeVisible()

    // Open Edit sheet and verify DatePicker enables future dates (e.g. Dec 28)
    await userEvent.click(
      screen.getByRole('button', {
        name: 'Verify Wave 3 Playwright suite',
        exact: true,
      })
    )
    await userEvent.click(screen.getByRole('button', { name: /Dec 24/i }))
    const futureDay = screen
      .getByRole('button', { name: /December 28th/i })
      .first()
    await expect.element(futureDay).toBeEnabled()
    await userEvent.click(futureDay)
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await expect.element(screen.getByText('Dec 28')).toBeVisible()
  })

  it('creates a folder in File Explorer and navigates back via Root breadcrumb', async () => {
    await page.viewport(1280, 860)
    const screen = await render(<FileExplorerApp />)

    await userEvent.click(screen.getByRole('button', { name: 'New folder' }))
    await userEvent.fill(screen.getByLabelText('Folder name'), 'Wave3 Specs')
    await userEvent.click(screen.getByRole('button', { name: 'Create' }))

    await expect
      .element(screen.getByRole('button', { name: 'Wave3 Specs', exact: true }))
      .toBeVisible()
    await userEvent.click(
      screen.getByRole('button', { name: 'Wave3 Specs', exact: true })
    )
    await expect.element(screen.getByText('Empty folder view')).toBeVisible()
    await userEvent.click(
      screen.getByRole('button', { name: 'Root', exact: true })
    )
    await expect
      .element(screen.getByRole('button', { name: 'Wave3 Specs', exact: true }))
      .toBeVisible()

    // Grid view exposes entry checkboxes and item actions menu
    await userEvent.click(screen.getByRole('button', { name: 'Grid view' }))
    await expect
      .element(screen.getByRole('checkbox', { name: 'Select Design Assets' }))
      .toBeVisible()
    await expect
      .element(
        screen.getByRole('button', { name: 'Actions for Design Assets' })
      )
      .toBeVisible()
  })

  it('creates a post, adds inline comments, and filters Saved posts in Social Media', async () => {
    await page.viewport(1440, 900)
    const screen = await render(<SocialMediaApp />)

    await expect.element(screen.getByText('Toby Belhome').first()).toBeVisible()
    await expect.element(screen.getByText('crunchtech').first()).toBeVisible()
    await expect.element(screen.getByText('Suggested for you')).toBeVisible()
    await expect.element(screen.getByText('Trending artists')).toBeVisible()

    await userEvent.click(
      screen.getByRole('button', { name: 'Create post' }).first()
    )
    await userEvent.fill(
      screen.getByPlaceholder("What's on your mind?"),
      'Shipped procedural social feed scenes.'
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Post', exact: true }).last()
    )

    await expect
      .element(screen.getByText('Shipped procedural social feed scenes.'))
      .toBeVisible()
    await expect.element(screen.getByText('129')).toBeVisible()

    await userEvent.click(
      screen.getByRole('button', { name: 'View all 3 comments' }).first()
    )
    await expect.element(screen.getByText('Where is this place?')).toBeVisible()
    await userEvent.fill(
      screen.getByRole('textbox', { name: "Comment on crunchtech's post" }),
      'Awesome timber facade!'
    )
    const crunchtechCommentForm = screen
      .getByRole('textbox', { name: "Comment on crunchtech's post" })
      .element()
      .closest('form')
    const submitBtn = crunchtechCommentForm?.querySelector(
      'button[type="submit"]'
    )
    if (!(submitBtn instanceof HTMLButtonElement)) {
      throw new Error('Missing comment submit button')
    }
    await userEvent.click(submitBtn)
    await expect
      .element(screen.getByText('Awesome timber facade!'))
      .toBeVisible()

    await userEvent.click(
      screen.getByRole('button', { name: 'Save post' }).first()
    )
    await userEvent.click(screen.getByRole('button', { name: 'Saved' }).first())
    await expect.element(screen.getByText('Saved posts')).toBeVisible()
    await expect
      .element(screen.getByText('Shipped procedural social feed scenes.'))
      .toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Back to feed' }))
    await expect
      .element(screen.getByText('thoughts_daily').first())
      .toBeVisible()
  })
})
