import { useRef, useState } from 'react'
import { type ThemeScaleKey } from '@/config/theme-presets'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  type Collapsible,
  type ContentLayout,
  useLayout,
} from '@/context/layout-provider'
import { useTheme } from '@/context/theme-provider'
import { SettingsCard, SettingsRow } from '@/components/settings/settings-card'

function SegmentedTabs<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: T
  onChange: (next: T) => void
  options: { value: T; label: string }[]
  ariaLabel: string
}) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx: number | null = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % options.length
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + options.length) % options.length
    } else if (e.key === 'Home') {
      nextIdx = 0
    } else if (e.key === 'End') {
      nextIdx = options.length - 1
    }

    if (nextIdx !== null) {
      e.preventDefault()
      onChange(options[nextIdx].value)
      buttonRefs.current[nextIdx]?.focus()
    }
  }

  return (
    <div
      role='radiogroup'
      aria-label={ariaLabel}
      className='inline-flex flex-wrap rounded-lg border bg-muted/40 p-1'
    >
      {options.map((opt, idx) => {
        const checked = value === opt.value
        return (
          <button
            key={opt.value}
            ref={(el) => {
              buttonRefs.current[idx] = el
            }}
            type='button'
            role='radio'
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden',
              checked
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export function DisplayForm() {
  const {
    contentLayout,
    defaultContentLayout,
    setContentLayout,
    variant,
    defaultVariant,
    setVariant,
    collapsible,
    defaultCollapsible,
    setCollapsible,
    resetLayout,
  } = useLayout()
  const { scale, defaultScale, setScale } = useTheme()

  const [savedSnapshot, setSavedSnapshot] = useState(() => ({
    contentLayout,
    variant,
    collapsible,
    scale,
  }))

  const isDirty =
    contentLayout !== savedSnapshot.contentLayout ||
    variant !== savedSnapshot.variant ||
    collapsible !== savedSnapshot.collapsible ||
    scale !== savedSnapshot.scale

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSavedSnapshot({ contentLayout, variant, collapsible, scale })
    toast.success('Display settings saved to workspace cookies.')
  }

  const handleReset = () => {
    resetLayout()
    setScale(defaultScale)
    setSavedSnapshot({
      contentLayout: defaultContentLayout,
      variant: defaultVariant,
      collapsible: defaultCollapsible,
      scale: defaultScale,
    })
    toast.info('Reset display settings to default.')
  }

  return (
    <form id='settings-display-form' onSubmit={handleSubmit}>
      <SettingsCard
        title='Display'
        description='Adjust the dashboard layout and reading density.'
        formId='settings-display-form'
        hint='Layout changes apply live across all pages.'
        isDirty={isDirty}
        onReset={handleReset}
      >
        <SettingsRow
          label='Content layout'
          description='Stretch dashboard grids full-width or constrain to a centered container.'
        >
          <SegmentedTabs<ContentLayout>
            value={contentLayout}
            ariaLabel='Content layout'
            onChange={(val) => {
              setContentLayout(val)
            }}
            options={[
              { value: 'full', label: 'Full width' },
              { value: 'centered', label: 'Centered' },
            ]}
          />
        </SettingsRow>

        <SettingsRow
          label='Sidebar variant'
          description='Choose between inset card shell, full sidebar, or floating panel.'
        >
          <SegmentedTabs<'inset' | 'sidebar' | 'floating'>
            value={variant}
            ariaLabel='Sidebar variant'
            onChange={(val) => {
              setVariant(val)
            }}
            options={[
              { value: 'inset', label: 'Inset' },
              { value: 'sidebar', label: 'Sidebar' },
              { value: 'floating', label: 'Floating' },
            ]}
          />
        </SettingsRow>

        <SettingsRow
          label='Sidebar collapse'
          description='Control how the desktop sidebar minimizes when toggled.'
        >
          <SegmentedTabs<Collapsible>
            value={collapsible}
            ariaLabel='Sidebar collapse'
            onChange={(val) => {
              setCollapsible(val)
            }}
            options={[
              { value: 'icon', label: 'Icons' },
              { value: 'offcanvas', label: 'Hidden' },
            ]}
          />
        </SettingsRow>

        <SettingsRow
          label='Interface scale'
          description='Adjust root sizing density for high-DPI or compact displays.'
        >
          <SegmentedTabs<ThemeScaleKey>
            value={scale}
            ariaLabel='Interface scale'
            onChange={(val) => {
              setScale(val)
            }}
            options={[
              { value: 'xs', label: 'Compact' },
              { value: 'default', label: 'Default' },
              { value: 'lg', label: 'Large' },
            ]}
          />
        </SettingsRow>
      </SettingsCard>
    </form>
  )
}
