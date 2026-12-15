import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  applyThemeCustomVars,
  type ChartColorKey,
  THEME_COLOR_KEYS,
  type ThemeColorKey,
  type ThemeRadiusKey,
  type ThemeScaleKey,
} from '@/config/theme-presets'
import { getCookie, removeCookie, setCookie } from '@/lib/cookies'

type Theme = 'dark' | 'light' | 'system'
type ResolvedTheme = Exclude<Theme, 'system'>

const DEFAULT_THEME: Theme = 'system'
const DEFAULT_THEME_COLOR: ThemeColorKey = 'default'
const DEFAULT_CHART_COLOR: ChartColorKey = 'default'
const DEFAULT_RADIUS: ThemeRadiusKey = 'lg'
const DEFAULT_SCALE: ThemeScaleKey = 'default'

const THEME_COOKIE_NAME = 'vite-ui-theme'
const THEME_COLOR_COOKIE = 'theme_color'
const CHART_COLOR_COOKIE = 'chart_color'
const RADIUS_COOKIE = 'theme_radius'
const SCALE_COOKIE = 'theme_scale'
const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365 // 1 year

const VALID_RADII: readonly ThemeRadiusKey[] = ['none', 'sm', 'md', 'lg', 'xl']
const VALID_SCALES: readonly ThemeScaleKey[] = ['default', 'xs', 'lg']

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type ThemeProviderState = {
  defaultTheme: Theme
  resolvedTheme: ResolvedTheme
  theme: Theme
  setTheme: (theme: Theme) => void
  resetTheme: () => void
  defaultThemeColor: ThemeColorKey
  themeColor: ThemeColorKey
  setThemeColor: (color: ThemeColorKey) => void
  defaultChartColor: ChartColorKey
  chartColor: ChartColorKey
  setChartColor: (color: ChartColorKey) => void
  defaultRadius: ThemeRadiusKey
  radius: ThemeRadiusKey
  setRadius: (radius: ThemeRadiusKey) => void
  defaultScale: ThemeScaleKey
  scale: ThemeScaleKey
  setScale: (scale: ThemeScaleKey) => void
  randomizeTheme: () => void
  resetAppearance: () => void
}

const initialState: ThemeProviderState = {
  defaultTheme: DEFAULT_THEME,
  resolvedTheme: 'light',
  theme: DEFAULT_THEME,
  setTheme: () => null,
  resetTheme: () => null,
  defaultThemeColor: DEFAULT_THEME_COLOR,
  themeColor: DEFAULT_THEME_COLOR,
  setThemeColor: () => null,
  defaultChartColor: DEFAULT_CHART_COLOR,
  chartColor: DEFAULT_CHART_COLOR,
  setChartColor: () => null,
  defaultRadius: DEFAULT_RADIUS,
  radius: DEFAULT_RADIUS,
  setRadius: () => null,
  defaultScale: DEFAULT_SCALE,
  scale: DEFAULT_SCALE,
  setScale: () => null,
  randomizeTheme: () => null,
  resetAppearance: () => null,
}

const ThemeContext = createContext<ThemeProviderState>(initialState)

function readValidCookie<T extends string>(
  name: string,
  valid: readonly T[],
  fallback: T
): T {
  const saved = getCookie(name)
  return valid.includes(saved as T) ? (saved as T) : fallback
}

export function ThemeProvider({
  children,
  defaultTheme = DEFAULT_THEME,
  storageKey = THEME_COOKIE_NAME,
  ...props
}: ThemeProviderProps) {
  const [theme, _setTheme] = useState<Theme>(
    () => (getCookie(storageKey) as Theme) || defaultTheme
  )
  const [themeColor, _setThemeColor] = useState<ThemeColorKey>(() =>
    readValidCookie(THEME_COLOR_COOKIE, THEME_COLOR_KEYS, DEFAULT_THEME_COLOR)
  )
  const [chartColor, _setChartColor] = useState<ChartColorKey>(() =>
    readValidCookie(CHART_COLOR_COOKIE, THEME_COLOR_KEYS, DEFAULT_CHART_COLOR)
  )
  const [radius, _setRadius] = useState<ThemeRadiusKey>(() =>
    readValidCookie(RADIUS_COOKIE, VALID_RADII, DEFAULT_RADIUS)
  )
  const [scale, _setScale] = useState<ThemeScaleKey>(() =>
    readValidCookie(SCALE_COOKIE, VALID_SCALES, DEFAULT_SCALE)
  )

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches
  )

  const resolvedTheme = useMemo((): ResolvedTheme => {
    if (theme === 'system') {
      return systemPrefersDark ? 'dark' : 'light'
    }
    return theme as ResolvedTheme
  }, [theme, systemPrefersDark])

  useEffect(() => {
    const root = window.document.documentElement
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const applyThemeClass = (currentResolvedTheme: ResolvedTheme) => {
      root.classList.remove('light', 'dark')
      root.classList.add(currentResolvedTheme)
    }

    const handleChange = () => {
      setSystemPrefersDark(mediaQuery.matches)
    }

    applyThemeClass(resolvedTheme)
    applyThemeCustomVars({
      resolvedTheme,
      themeColor,
      chartColor,
      radius,
      scale,
    })

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [resolvedTheme, themeColor, chartColor, radius, scale])

  const setTheme = (nextTheme: Theme) => {
    setCookie(storageKey, nextTheme, THEME_COOKIE_MAX_AGE)
    _setTheme(nextTheme)
  }

  const resetTheme = () => {
    removeCookie(storageKey)
    _setTheme(DEFAULT_THEME)
  }

  const setThemeColor = (color: ThemeColorKey) => {
    if (color === DEFAULT_THEME_COLOR) {
      removeCookie(THEME_COLOR_COOKIE)
    } else {
      setCookie(THEME_COLOR_COOKIE, color, THEME_COOKIE_MAX_AGE)
    }
    _setThemeColor(color)
  }

  const setChartColor = (color: ChartColorKey) => {
    if (color === DEFAULT_CHART_COLOR) {
      removeCookie(CHART_COLOR_COOKIE)
    } else {
      setCookie(CHART_COLOR_COOKIE, color, THEME_COOKIE_MAX_AGE)
    }
    _setChartColor(color)
  }

  const setRadius = (nextRadius: ThemeRadiusKey) => {
    if (nextRadius === DEFAULT_RADIUS) {
      removeCookie(RADIUS_COOKIE)
    } else {
      setCookie(RADIUS_COOKIE, nextRadius, THEME_COOKIE_MAX_AGE)
    }
    _setRadius(nextRadius)
  }

  const setScale = (nextScale: ThemeScaleKey) => {
    if (nextScale === DEFAULT_SCALE) {
      removeCookie(SCALE_COOKIE)
    } else {
      setCookie(SCALE_COOKIE, nextScale, THEME_COOKIE_MAX_AGE)
    }
    _setScale(nextScale)
  }

  const randomizeTheme = () => {
    const accentChoices = THEME_COLOR_KEYS.filter((k) => k !== 'default')
    const pickColor =
      accentChoices[Math.floor(Math.random() * accentChoices.length)]
    const pickChart =
      accentChoices[Math.floor(Math.random() * accentChoices.length)]
    const pickRadius =
      VALID_RADII[Math.floor(Math.random() * VALID_RADII.length)]
    setThemeColor(pickColor)
    setChartColor(pickChart)
    setRadius(pickRadius)
  }

  const resetAppearance = () => {
    removeCookie(THEME_COLOR_COOKIE)
    removeCookie(CHART_COLOR_COOKIE)
    removeCookie(RADIUS_COOKIE)
    removeCookie(SCALE_COOKIE)
    _setThemeColor(DEFAULT_THEME_COLOR)
    _setChartColor(DEFAULT_CHART_COLOR)
    _setRadius(DEFAULT_RADIUS)
    _setScale(DEFAULT_SCALE)
    resetTheme()
  }

  const contextValue: ThemeProviderState = {
    defaultTheme,
    resolvedTheme,
    theme,
    setTheme,
    resetTheme,
    defaultThemeColor: DEFAULT_THEME_COLOR,
    themeColor,
    setThemeColor,
    defaultChartColor: DEFAULT_CHART_COLOR,
    chartColor,
    setChartColor,
    defaultRadius: DEFAULT_RADIUS,
    radius,
    setRadius,
    defaultScale: DEFAULT_SCALE,
    scale,
    setScale,
    randomizeTheme,
    resetAppearance,
  }

  return (
    <ThemeContext value={contextValue} {...props}>
      {children}
    </ThemeContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
  const context = useContext(ThemeContext)

  if (!context) throw new Error('useTheme must be used within a ThemeProvider')

  return context
}
