import { createContext, useContext, useState } from 'react'
import { getCookie, removeCookie, setCookie } from '@/lib/cookies'

export type Collapsible = 'offcanvas' | 'icon' | 'none'
type Variant = 'inset' | 'sidebar' | 'floating'
export type ContentLayout = 'full' | 'centered'

const LAYOUT_COLLAPSIBLE_COOKIE_NAME = 'layout_collapsible'
const LAYOUT_VARIANT_COOKIE_NAME = 'layout_variant'
const LAYOUT_CONTENT_COOKIE_NAME = 'layout_content'
const LAYOUT_COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

const DEFAULT_VARIANT: Variant = 'inset'
const DEFAULT_COLLAPSIBLE: Collapsible = 'icon'
const DEFAULT_CONTENT_LAYOUT: ContentLayout = 'full'

type LayoutContextType = {
  resetLayout: () => void

  defaultCollapsible: Collapsible
  collapsible: Collapsible
  setCollapsible: (collapsible: Collapsible) => void

  defaultVariant: Variant
  variant: Variant
  setVariant: (variant: Variant) => void

  defaultContentLayout: ContentLayout
  contentLayout: ContentLayout
  setContentLayout: (layout: ContentLayout) => void
}

const LayoutContext = createContext<LayoutContextType | null>(null)

type LayoutProviderProps = {
  children: React.ReactNode
}

export function LayoutProvider({ children }: LayoutProviderProps) {
  const [collapsible, _setCollapsible] = useState<Collapsible>(() => {
    const saved = getCookie(LAYOUT_COLLAPSIBLE_COOKIE_NAME)
    return (saved as Collapsible) || DEFAULT_COLLAPSIBLE
  })

  const [variant, _setVariant] = useState<Variant>(() => {
    const saved = getCookie(LAYOUT_VARIANT_COOKIE_NAME)
    return (saved as Variant) || DEFAULT_VARIANT
  })

  const [contentLayout, _setContentLayout] = useState<ContentLayout>(() => {
    const saved = getCookie(LAYOUT_CONTENT_COOKIE_NAME)
    return saved === 'centered' || saved === 'full'
      ? saved
      : DEFAULT_CONTENT_LAYOUT
  })

  const setCollapsible = (newCollapsible: Collapsible) => {
    _setCollapsible(newCollapsible)
    setCookie(
      LAYOUT_COLLAPSIBLE_COOKIE_NAME,
      newCollapsible,
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setVariant = (newVariant: Variant) => {
    _setVariant(newVariant)
    setCookie(LAYOUT_VARIANT_COOKIE_NAME, newVariant, LAYOUT_COOKIE_MAX_AGE)
  }

  const setContentLayout = (newContentLayout: ContentLayout) => {
    _setContentLayout(newContentLayout)
    if (newContentLayout === DEFAULT_CONTENT_LAYOUT) {
      removeCookie(LAYOUT_CONTENT_COOKIE_NAME)
    } else {
      setCookie(
        LAYOUT_CONTENT_COOKIE_NAME,
        newContentLayout,
        LAYOUT_COOKIE_MAX_AGE
      )
    }
  }

  const resetLayout = () => {
    setCollapsible(DEFAULT_COLLAPSIBLE)
    setVariant(DEFAULT_VARIANT)
    setContentLayout(DEFAULT_CONTENT_LAYOUT)
  }

  const contextValue: LayoutContextType = {
    resetLayout,
    defaultCollapsible: DEFAULT_COLLAPSIBLE,
    collapsible,
    setCollapsible,
    defaultVariant: DEFAULT_VARIANT,
    variant,
    setVariant,
    defaultContentLayout: DEFAULT_CONTENT_LAYOUT,
    contentLayout,
    setContentLayout,
  }

  return <LayoutContext value={contextValue}>{children}</LayoutContext>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLayout() {
  const context = useContext(LayoutContext)
  if (!context) {
    throw new Error('useLayout must be used within a LayoutProvider')
  }
  return context
}

// eslint-disable-next-line react-refresh/only-export-components
export function useOptionalLayout() {
  return useContext(LayoutContext)
}
