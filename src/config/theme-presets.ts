export const THEME_COLOR_KEYS = [
  'default',
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
] as const

export type ThemeColorKey = (typeof THEME_COLOR_KEYS)[number]
export type ChartColorKey = ThemeColorKey

export type ThemeRadiusKey = 'none' | 'sm' | 'md' | 'lg' | 'xl'
export type ThemeScaleKey = 'default' | 'xs' | 'lg'

type ThemeColorTokens = {
  primary: string
  primaryForeground: string
  ring: string
}

type ThemeColorPreset = {
  id: ThemeColorKey
  label: string
  swatch: string
  light: ThemeColorTokens
  dark: ThemeColorTokens
}

type ChartColorPreset = {
  id: ChartColorKey
  label: string
  swatch: string
  light: readonly [string, string, string, string, string]
  dark: readonly [string, string, string, string, string]
}

export const THEME_COLOR_PRESETS: Record<ThemeColorKey, ThemeColorPreset> = {
  default: {
    id: 'default',
    label: 'Default',
    swatch: '#18181b',
    light: {
      primary: 'oklch(0.205 0 0)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.708 0 0)',
    },
    dark: {
      primary: 'oklch(0.922 0 0)',
      primaryForeground: 'oklch(0.205 0 0)',
      ring: 'oklch(0.556 0 0)',
    },
  },
  red: {
    id: 'red',
    label: 'Red',
    swatch: '#dc2626',
    light: {
      primary: 'oklch(0.577 0.245 27.325)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.577 0.245 27.325)',
    },
    dark: {
      primary: 'oklch(0.637 0.237 25.331)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.637 0.237 25.331)',
    },
  },
  orange: {
    id: 'orange',
    label: 'Orange',
    swatch: '#ea580c',
    light: {
      primary: 'oklch(0.646 0.222 41.116)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.646 0.222 41.116)',
    },
    dark: {
      primary: 'oklch(0.705 0.213 47.604)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.705 0.213 47.604)',
    },
  },
  amber: {
    id: 'amber',
    label: 'Amber',
    swatch: '#d97706',
    light: {
      primary: 'oklch(0.666 0.179 58.318)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.666 0.179 58.318)',
    },
    dark: {
      primary: 'oklch(0.769 0.188 70.08)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.769 0.188 70.08)',
    },
  },
  yellow: {
    id: 'yellow',
    label: 'Yellow',
    swatch: '#ca8a04',
    light: {
      primary: 'oklch(0.795 0.184 86.047)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.795 0.184 86.047)',
    },
    dark: {
      primary: 'oklch(0.852 0.199 91.936)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.852 0.199 91.936)',
    },
  },
  lime: {
    id: 'lime',
    label: 'Lime',
    swatch: '#65a30d',
    light: {
      primary: 'oklch(0.648 0.2 131.684)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.648 0.2 131.684)',
    },
    dark: {
      primary: 'oklch(0.768 0.233 130.85)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.768 0.233 130.85)',
    },
  },
  green: {
    id: 'green',
    label: 'Green',
    swatch: '#16a34a',
    light: {
      primary: 'oklch(0.596 0.174 149.214)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.596 0.174 149.214)',
    },
    dark: {
      primary: 'oklch(0.696 0.17 162.48)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.696 0.17 162.48)',
    },
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    swatch: '#059669',
    light: {
      primary: 'oklch(0.596 0.145 163.225)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.596 0.145 163.225)',
    },
    dark: {
      primary: 'oklch(0.696 0.17 162.48)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.696 0.17 162.48)',
    },
  },
  teal: {
    id: 'teal',
    label: 'Teal',
    swatch: '#0d9488',
    light: {
      primary: 'oklch(0.6 0.118 184.704)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.6 0.118 184.704)',
    },
    dark: {
      primary: 'oklch(0.704 0.14 182.503)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.704 0.14 182.503)',
    },
  },
  cyan: {
    id: 'cyan',
    label: 'Cyan',
    swatch: '#0891b2',
    light: {
      primary: 'oklch(0.609 0.126 221.723)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.609 0.126 221.723)',
    },
    dark: {
      primary: 'oklch(0.715 0.143 215.221)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.715 0.143 215.221)',
    },
  },
  sky: {
    id: 'sky',
    label: 'Sky',
    swatch: '#0284c7',
    light: {
      primary: 'oklch(0.588 0.158 241.966)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.588 0.158 241.966)',
    },
    dark: {
      primary: 'oklch(0.685 0.169 237.323)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.685 0.169 237.323)',
    },
  },
  blue: {
    id: 'blue',
    label: 'Blue',
    swatch: '#2563eb',
    light: {
      primary: 'oklch(0.546 0.245 262.881)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.546 0.245 262.881)',
    },
    dark: {
      primary: 'oklch(0.623 0.214 259.815)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.623 0.214 259.815)',
    },
  },
  indigo: {
    id: 'indigo',
    label: 'Indigo',
    swatch: '#4f46e5',
    light: {
      primary: 'oklch(0.511 0.262 276.966)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.511 0.262 276.966)',
    },
    dark: {
      primary: 'oklch(0.585 0.233 277.117)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.585 0.233 277.117)',
    },
  },
  violet: {
    id: 'violet',
    label: 'Violet',
    swatch: '#7c3aed',
    light: {
      primary: 'oklch(0.541 0.281 293.009)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.541 0.281 293.009)',
    },
    dark: {
      primary: 'oklch(0.606 0.25 292.717)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.606 0.25 292.717)',
    },
  },
  purple: {
    id: 'purple',
    label: 'Purple',
    swatch: '#9333ea',
    light: {
      primary: 'oklch(0.558 0.288 302.321)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.558 0.288 302.321)',
    },
    dark: {
      primary: 'oklch(0.627 0.265 303.9)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.627 0.265 303.9)',
    },
  },
  fuchsia: {
    id: 'fuchsia',
    label: 'Fuchsia',
    swatch: '#c026d3',
    light: {
      primary: 'oklch(0.591 0.293 322.896)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.591 0.293 322.896)',
    },
    dark: {
      primary: 'oklch(0.667 0.295 322.15)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.667 0.295 322.15)',
    },
  },
  pink: {
    id: 'pink',
    label: 'Pink',
    swatch: '#db2777',
    light: {
      primary: 'oklch(0.592 0.249 0.584)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.592 0.249 0.584)',
    },
    dark: {
      primary: 'oklch(0.656 0.241 354.308)',
      primaryForeground: 'oklch(0.145 0 0)',
      ring: 'oklch(0.656 0.241 354.308)',
    },
  },
  rose: {
    id: 'rose',
    label: 'Rose',
    swatch: '#e11d48',
    light: {
      primary: 'oklch(0.586 0.253 17.585)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.586 0.253 17.585)',
    },
    dark: {
      primary: 'oklch(0.645 0.246 16.439)',
      primaryForeground: 'oklch(0.985 0 0)',
      ring: 'oklch(0.645 0.246 16.439)',
    },
  },
}

const MONOCHROME_CHART_LIGHT = [
  'oklch(0.84 0 0)',
  'oklch(0.62 0 0)',
  'oklch(0.46 0 0)',
  'oklch(0.32 0 0)',
  'oklch(0.205 0 0)',
] as const

const MONOCHROME_CHART_DARK = [
  'oklch(0.84 0 0)',
  'oklch(0.68 0 0)',
  'oklch(0.54 0 0)',
  'oklch(0.4 0 0)',
  'oklch(0.28 0 0)',
] as const

const HUE_BY_KEY: Record<Exclude<ThemeColorKey, 'default'>, number> = {
  red: 26,
  orange: 44,
  amber: 65,
  yellow: 88,
  lime: 130,
  green: 149,
  emerald: 163,
  teal: 184,
  cyan: 215,
  sky: 238,
  blue: 260,
  indigo: 277,
  violet: 293,
  purple: 304,
  fuchsia: 322,
  pink: 354,
  rose: 16,
}

function buildHueRamp(hue: number, isDark: boolean) {
  if (isDark) {
    return [
      `oklch(0.82 0.14 ${hue})`,
      `oklch(0.72 0.19 ${hue})`,
      `oklch(0.63 0.21 ${hue})`,
      `oklch(0.54 0.20 ${hue})`,
      `oklch(0.45 0.17 ${hue})`,
    ] as const
  }
  return [
    `oklch(0.78 0.13 ${hue})`,
    `oklch(0.68 0.18 ${hue})`,
    `oklch(0.58 0.21 ${hue})`,
    `oklch(0.49 0.19 ${hue})`,
    `oklch(0.41 0.16 ${hue})`,
  ] as const
}

export const CHART_COLOR_PRESETS: Record<ChartColorKey, ChartColorPreset> =
  Object.fromEntries(
    THEME_COLOR_KEYS.map((key) => {
      const themePreset = THEME_COLOR_PRESETS[key]
      if (key === 'default') {
        return [
          key,
          {
            id: key,
            label: themePreset.label,
            swatch: themePreset.swatch,
            light: MONOCHROME_CHART_LIGHT,
            dark: MONOCHROME_CHART_DARK,
          },
        ]
      }
      const hue = HUE_BY_KEY[key]
      return [
        key,
        {
          id: key,
          label: themePreset.label,
          swatch: themePreset.swatch,
          light: buildHueRamp(hue, false),
          dark: buildHueRamp(hue, true),
        },
      ]
    })
  ) as Record<ChartColorKey, ChartColorPreset>

export const THEME_RADII: Record<
  ThemeRadiusKey,
  { label: string; value: string }
> = {
  none: { label: '0', value: '0rem' },
  sm: { label: 'SM', value: '0.375rem' },
  md: { label: 'MD', value: '0.5rem' },
  lg: { label: 'LG', value: '0.625rem' },
  xl: { label: 'XL', value: '0.875rem' },
}

export const THEME_SCALES: Record<
  ThemeScaleKey,
  { label: string; rootFontSize: string }
> = {
  xs: { label: 'XS', rootFontSize: '14.5px' },
  default: { label: 'Default', rootFontSize: '16px' },
  lg: { label: 'LG', rootFontSize: '17px' },
}

export function applyThemeCustomVars({
  resolvedTheme,
  themeColor,
  chartColor,
  radius,
  scale,
}: {
  resolvedTheme: 'light' | 'dark'
  themeColor: ThemeColorKey
  chartColor: ChartColorKey
  radius: ThemeRadiusKey
  scale: ThemeScaleKey
}) {
  const root = window.document.documentElement

  if (themeColor === 'default') {
    root.style.removeProperty('--primary')
    root.style.removeProperty('--primary-foreground')
    root.style.removeProperty('--ring')
    root.style.removeProperty('--sidebar-primary')
    root.style.removeProperty('--sidebar-primary-foreground')
    root.removeAttribute('data-theme-color')
  } else {
    const preset = THEME_COLOR_PRESETS[themeColor]?.[resolvedTheme]
    if (preset) {
      root.style.setProperty('--primary', preset.primary)
      root.style.setProperty('--primary-foreground', preset.primaryForeground)
      root.style.setProperty('--ring', preset.ring)
      root.style.setProperty('--sidebar-primary', preset.primary)
      root.style.setProperty(
        '--sidebar-primary-foreground',
        preset.primaryForeground
      )
      root.setAttribute('data-theme-color', themeColor)
    }
  }

  if (chartColor === 'default') {
    for (let i = 1; i <= 5; i++) {
      root.style.removeProperty(`--chart-${i}`)
    }
    root.removeAttribute('data-chart-color')
  } else {
    const ramp = CHART_COLOR_PRESETS[chartColor]?.[resolvedTheme]
    if (ramp) {
      ramp.forEach((value, idx) => {
        root.style.setProperty(`--chart-${idx + 1}`, value)
      })
      root.setAttribute('data-chart-color', chartColor)
    }
  }

  if (radius === 'lg') {
    root.style.removeProperty('--radius')
    root.removeAttribute('data-theme-radius')
  } else {
    root.style.setProperty('--radius', THEME_RADII[radius].value)
    root.setAttribute('data-theme-radius', radius)
  }

  if (scale === 'default') {
    root.removeAttribute('data-theme-scale')
  } else {
    root.setAttribute('data-theme-scale', scale)
  }
}
