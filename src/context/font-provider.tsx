import { createContext, useContext, useEffect, useState } from 'react'
import {
  type DisplayFont,
  displayFonts,
  type Font,
  fonts,
} from '@/config/fonts'
import { getCookie, removeCookie, setCookie } from '@/lib/cookies'

const DEFAULT_FONT: Font = fonts[0]
const DEFAULT_DISPLAY_FONT: DisplayFont = displayFonts[0]
const FONT_COOKIE_NAME = 'font'
const DISPLAY_FONT_COOKIE_NAME = 'display_font'
const FONT_COOKIE_MAX_AGE = 60 * 60 * 24 * 365 // 1 year

type FontContextType = {
  defaultFont: Font
  font: Font
  setFont: (font: Font) => void
  resetFont: () => void
  defaultDisplayFont: DisplayFont
  displayFont: DisplayFont
  setDisplayFont: (font: DisplayFont) => void
  resetDisplayFont: () => void
}

const FontContext = createContext<FontContextType | null>(null)

export function FontProvider({ children }: { children: React.ReactNode }) {
  const [font, _setFont] = useState<Font>(() => {
    const savedFont = getCookie(FONT_COOKIE_NAME)
    return fonts.includes(savedFont as Font)
      ? (savedFont as Font)
      : DEFAULT_FONT
  })

  const [displayFont, _setDisplayFont] = useState<DisplayFont>(() => {
    const savedDisplay = getCookie(DISPLAY_FONT_COOKIE_NAME)
    return displayFonts.includes(savedDisplay as DisplayFont)
      ? (savedDisplay as DisplayFont)
      : DEFAULT_DISPLAY_FONT
  })

  useEffect(() => {
    const root = document.documentElement
    root.classList.forEach((cls) => {
      if (cls.startsWith('font-')) root.classList.remove(cls)
    })
    root.classList.add(`font-${font}`)
  }, [font])

  useEffect(() => {
    const root = document.documentElement
    if (displayFont === 'default') {
      root.style.removeProperty('--font-display')
    } else {
      root.style.setProperty('--font-display', `var(--font-${displayFont})`)
    }
  }, [displayFont])

  const setFont = (nextFont: Font) => {
    if (nextFont === DEFAULT_FONT) {
      removeCookie(FONT_COOKIE_NAME)
    } else {
      setCookie(FONT_COOKIE_NAME, nextFont, FONT_COOKIE_MAX_AGE)
    }
    _setFont(nextFont)
  }

  const resetFont = () => {
    removeCookie(FONT_COOKIE_NAME)
    _setFont(DEFAULT_FONT)
  }

  const setDisplayFont = (nextDisplay: DisplayFont) => {
    if (nextDisplay === DEFAULT_DISPLAY_FONT) {
      removeCookie(DISPLAY_FONT_COOKIE_NAME)
    } else {
      setCookie(DISPLAY_FONT_COOKIE_NAME, nextDisplay, FONT_COOKIE_MAX_AGE)
    }
    _setDisplayFont(nextDisplay)
  }

  const resetDisplayFont = () => {
    removeCookie(DISPLAY_FONT_COOKIE_NAME)
    _setDisplayFont(DEFAULT_DISPLAY_FONT)
  }

  return (
    <FontContext
      value={{
        defaultFont: DEFAULT_FONT,
        font,
        setFont,
        resetFont,
        defaultDisplayFont: DEFAULT_DISPLAY_FONT,
        displayFont,
        setDisplayFont,
        resetDisplayFont,
      }}
    >
      {children}
    </FontContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useFont = () => {
  const context = useContext(FontContext)
  if (!context) {
    throw new Error('useFont must be used within a FontProvider')
  }
  return context
}
