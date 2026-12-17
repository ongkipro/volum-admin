import '@/styles/index.css'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { WorkflowAutomationApp } from './workflow-automation'

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header data-testid='mock-app-header' />,
}))

const waitForSheetAnimations = async (dialog: { element: () => Element }) => {
  await vi.waitFor(
    () => {
      expect(
        dialog
          .element()
          .getAnimations()
          .some((animation) => animation.playState === 'running')
      ).toBe(false)
    },
    { timeout: 5000 }
  )
}

describe('Workflow Automation Studio', () => {
  it('supports desktop palette search/favorites, inspector Setup/Settings edits, branching append, and deletion', async () => {
    await page.viewport(1366, 860)
    const screen = await render(<WorkflowAutomationApp />)

    await expect
      .element(screen.getByRole('heading', { name: 'Order processing' }))
      .toBeInTheDocument()
    await expect.element(screen.getByText(/5 steps/)).toBeInTheDocument()

    // Initial Stripe node inspector is open on desktop
    const inspector = screen.getByRole('complementary', {
      name: 'Step configuration inspector',
    })
    await expect.element(inspector.getByText('Acme Store (live)')).toBeVisible()

    // Palette search & star toggle
    const palette = screen.getByRole('complementary', {
      name: 'Workflow steps palette',
    })
    await userEvent.fill(palette.getByLabelText('Search steps'), 'Slack')
    await expect
      .element(
        palette
          .getByRole('button', { name: 'Remove Slack from favorites' })
          .first()
      )
      .toBeVisible()
    await userEvent.fill(palette.getByLabelText('Search steps'), '')

    // Edit Stripe inspector Setup and Save
    await userEvent.click(inspector.getByRole('button', { name: 'EUR' }))
    await userEvent.fill(inspector.getByLabelText('Minimum amount'), '350')
    await userEvent.fill(
      inspector.getByLabelText('Step summary'),
      'EUR 350+ payments'
    )
    await userEvent.click(inspector.getByRole('button', { name: 'Save' }))
    await expect
      .element(
        screen.getByRole('button', { name: /Stripe: EUR 350\+ payments/i })
      )
      .toBeVisible()

    // Switch to Settings tab and verify runtime policy controls
    await userEvent.click(inspector.getByRole('tab', { name: 'Settings' }))
    await expect
      .element(inspector.getByRole('switch', { name: 'Retry on failure' }))
      .toBeVisible()

    // Add a branched node using the node's + right handle
    await userEvent.click(
      screen.getByRole('button', { name: /Stripe: EUR 350\+ payments/i })
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Add step branch right' }).first()
    )
    const addStepDialog = screen.getByRole('dialog')
    await userEvent.click(
      addStepDialog.getByRole('button', { name: /HubSpot/i })
    )
    await expect.element(screen.getByText(/6 steps/)).toBeInTheDocument()

    // Use canvas floating controls: Auto layout and Delete selected step
    await userEvent.click(screen.getByRole('button', { name: 'Auto layout' }))
    await userEvent.click(
      screen.getByRole('button', { name: 'Delete selected step' })
    )
    await expect.element(screen.getByText(/5 steps/)).toBeInTheDocument()

    // Drag a node then Save in Inspector and verify dragged coordinates do not snap back
    const stripeNode = document.querySelector(
      '[data-workflow-node="stripe"]'
    ) as HTMLElement | null
    expect(stripeNode).not.toBeNull()
    const beforeLeft = stripeNode?.style.left
    stripeNode?.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        button: 0,
        pointerId: 1,
        isPrimary: true,
        clientX: 200,
        clientY: 100,
      })
    )
    await new Promise((r) => setTimeout(r, 16))
    stripeNode?.parentElement?.parentElement?.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        pointerId: 1,
        isPrimary: true,
        clientX: 300,
        clientY: 160,
      })
    )
    await new Promise((r) => setTimeout(r, 16))
    stripeNode?.parentElement?.parentElement?.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        pointerId: 1,
        isPrimary: true,
      })
    )
    await vi.waitFor(() => {
      expect(
        (
          document.querySelector(
            '[data-workflow-node="stripe"]'
          ) as HTMLElement | null
        )?.style.left
      ).not.toBe(beforeLeft)
    })
    const afterDragLeft = (
      document.querySelector(
        '[data-workflow-node="stripe"]'
      ) as HTMLElement | null
    )?.style.left

    await userEvent.click(
      screen.getByRole('button', { name: /Stripe: EUR 350\+ payments/i })
    )
    await userEvent.click(inspector.getByRole('button', { name: 'Save' }))
    await expect
      .poll(
        () =>
          (
            document.querySelector(
              '[data-workflow-node="stripe"]'
            ) as HTMLElement | null
          )?.style.left
      )
      .toBe(afterDragLeft)
  })

  it('opens mobile Steps drawer and bottom Step inspector sheet on narrow viewports', async () => {
    await page.viewport(390, 844)
    const screen = await render(<WorkflowAutomationApp />)

    await expect
      .element(screen.getByRole('button', { name: 'Steps' }))
      .toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'Steps' }))
    const stepsDialog = screen.getByRole('dialog', {
      name: 'Workflow steps palette',
    })
    await expect.element(stepsDialog).toBeVisible()
    await waitForSheetAnimations(stepsDialog)

    await userEvent.click(
      stepsDialog
        .getByRole('button', { name: /Delay.*Wait before continuing/i })
        .first()
    )
    await expect.element(stepsDialog).not.toBeInTheDocument()

    const inspectorDialog = screen.getByRole('dialog', {
      name: 'Step inspector',
    })
    await expect.element(inspectorDialog).toBeVisible()
    await waitForSheetAnimations(inspectorDialog)
    const summaryInput = inspectorDialog.getByLabelText('Step summary')
    await userEvent.fill(summaryInput, 'Wait 30 minutes')
    await expect.element(summaryInput).toHaveValue('Wait 30 minutes')
    await userEvent.click(inspectorDialog.getByRole('button', { name: 'Save' }))

    await expect.element(inspectorDialog).not.toBeInTheDocument()
    await expect
      .element(screen.getByRole('button', { name: /Delay: Wait 30 minutes/i }))
      .toBeInTheDocument()
  })
})
