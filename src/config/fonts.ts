/**
 * Available body and display fonts for runtime switching in Theme Customizer
 * and Appearance settings. Loaded via Google Fonts in `index.html` and mapped
 * to Tailwind v4 `--font-*` tokens in `src/styles/theme.css`.
 */
export const fonts = [
  'geist',
  'inter',
  'manrope',
  'roboto',
  'poppins',
  'montserrat',
  'pt-sans',
  'overpass-mono',
  'system',
] as const

export type Font = (typeof fonts)[number]

export const FONT_LABELS: Record<Font, string> = {
  geist: 'Geist',
  inter: 'Inter',
  manrope: 'Manrope',
  roboto: 'Roboto',
  poppins: 'Poppins',
  montserrat: 'Montserrat',
  'pt-sans': 'PT Sans',
  'overpass-mono': 'Overpass Mono',
  system: 'System UI',
}

export const displayFonts = [
  'default',
  'geist',
  'montserrat',
  'poppins',
  'plus-jakarta-sans',
  'outfit',
  'kumbh-sans',
] as const

export type DisplayFont = (typeof displayFonts)[number]

export const DISPLAY_FONT_LABELS: Record<DisplayFont, string> = {
  default: 'Inherit body font',
  geist: 'Geist',
  montserrat: 'Montserrat',
  poppins: 'Poppins',
  'plus-jakarta-sans': 'Plus Jakarta Sans',
  outfit: 'Outfit',
  'kumbh-sans': 'Kumbh Sans',
}
