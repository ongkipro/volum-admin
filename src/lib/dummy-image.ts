type DummyImageVariant =
  | 'product'
  | 'food'
  | 'property'
  | 'course'
  | 'social'
  | 'kanban'
  | 'document'
  | 'video'
  | 'archive'
  | 'design'

const VARIANT_DEFAULTS: Record<
  DummyImageVariant,
  { accent: string; bg: string; tag: string }
> = {
  product: { accent: '#2563eb', bg: '#eff6ff', tag: 'CATALOG' },
  food: { accent: '#d97706', bg: '#fffbeb', tag: 'KITCHEN' },
  property: { accent: '#059669', bg: '#ecfdf5', tag: 'ESTATE' },
  course: { accent: '#7c3aed', bg: '#f5f3ff', tag: 'ACADEMY' },
  social: { accent: '#e11d48', bg: '#fff1f2', tag: 'CREATOR' },
  kanban: { accent: '#0284c7', bg: '#f0f9ff', tag: 'SPRINT' },
  document: { accent: '#0f766e', bg: '#f0fdfa', tag: 'DOCUMENT' },
  video: { accent: '#9333ea', bg: '#faf5ff', tag: 'VIDEO' },
  archive: { accent: '#475569', bg: '#f8fafc', tag: 'ARCHIVE' },
  design: { accent: '#db2777', bg: '#fdf2f8', tag: 'DESIGN' },
}

const AVATAR_PALETTES = [
  ['#1e293b', '#38bdf8'],
  ['#312e81', '#a78bfa'],
  ['#064e3b', '#34d399'],
  ['#4c1d95', '#f472b6'],
  ['#7c2d12', '#fbbf24'],
  ['#0f172a', '#60a5fa'],
]

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** Generate a crisp offline-safe inline SVG portrait avatar data URL for assignee stacks. */
export function createDummyAvatar(name: string, index = 0): string {
  const hash = [...name].reduce((acc, ch) => acc + ch.charCodeAt(0), index)
  const palette = AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length]
  const bg = palette[0]
  const fg = palette[1]
  const initials = escapeXml(
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'U'
  )

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'><defs><linearGradient id='av' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='${bg}'/><stop offset='100%' stop-color='${fg}' stop-opacity='0.78'/></linearGradient></defs><rect width='96' height='96' rx='48' fill='url(#av)'/><text x='48' y='50' text-anchor='middle' dominant-baseline='central' font-family='ui-sans-serif, system-ui, sans-serif' font-size='32' font-weight='700' fill='#ffffff'>${initials}</text></svg>`

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const LOCAL_AVATAR_IDS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 19, 20, 21, 22, 23, 25,
  30, 40, 41,
] as const

const LOCAL_AVATAR_SET = new Set<number>(LOCAL_AVATAR_IDS)

/** Return a local downloaded portrait avatar path for numeric IDs or deterministic string seeds. */
export function getPhotoAvatar(idOrSeed: number | string, offset = 0): string {
  if (typeof idOrSeed === 'number' && LOCAL_AVATAR_SET.has(idOrSeed)) {
    return `/images/avatars/avatar-${idOrSeed}.jpg`
  }
  const seed = String(idOrSeed)
  const hash = [...seed].reduce(
    (acc, ch, idx) => acc + ch.charCodeAt(0) * (idx + 3),
    offset * 17
  )
  const picked = LOCAL_AVATAR_IDS[Math.abs(hash) % LOCAL_AVATAR_IDS.length]
  return `/images/avatars/avatar-${picked}.jpg`
}

/** Generate clean multi-layer studio SVG illustrations without overlay banners for editorial Notes covers. */
export function createNoteCoverArtwork(kind: 'laptop' | 'vr'): string {
  if (kind === 'laptop') {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='480' viewBox='0 0 640 480'><defs><radialGradient id='bgL' cx='50%' cy='42%' r='65%'><stop offset='0%' stop-color='#1e293b'/><stop offset='60%' stop-color='#0b0f19'/><stop offset='100%' stop-color='#030712'/></radialGradient><linearGradient id='scr' x1='15%' y1='0%' x2='85%' y2='100%'><stop offset='0%' stop-color='#0f172a'/><stop offset='42%' stop-color='#f97316'/><stop offset='78%' stop-color='#ec4899'/><stop offset='100%' stop-color='#fbbf24'/></linearGradient><linearGradient id='baseL' x1='0%' y1='0%' x2='100%' y2='0%'><stop offset='0%' stop-color='#334155'/><stop offset='50%' stop-color='#64748b'/><stop offset='100%' stop-color='#1e293b'/></linearGradient></defs><rect width='640' height='480' fill='url(#bgL)'/><ellipse cx='320' cy='355' rx='220' ry='36' fill='#f97316' fill-opacity='0.14'/><polygon points='175,112 465,112 440,295 200,295' rx='10' fill='#111827' stroke='#475569' stroke-width='4'/><polygon points='188,124 452,124 430,283 210,283' fill='url(#scr)'/><path d='M210,283 L430,283 L435,245 Q320,210 212,250 Z' fill='#fb923c' fill-opacity='0.35'/><polygon points='162,295 478,295 520,350 120,350' fill='url(#baseL)' stroke='#94a3b8' stroke-opacity='0.35' stroke-width='2'/><polygon points='260,322 380,322 392,342 248,342' fill='#0f172a' fill-opacity='0.6'/><ellipse cx='320' cy='302' rx='128' ry='5' fill='#f97316' fill-opacity='0.45'/></svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='480' viewBox='0 0 640 480'><defs><radialGradient id='bgV' cx='45%' cy='40%' r='70%'><stop offset='0%' stop-color='#4c1d95'/><stop offset='55%' stop-color='#1e1b4b'/><stop offset='100%' stop-color='#090d16'/></radialGradient><linearGradient id='visor' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='#e2e8f0'/><stop offset='100%' stop-color='#94a3b8'/></linearGradient><linearGradient id='glowC' x1='0%' y1='0%' x2='100%' y2='0%'><stop offset='0%' stop-color='#22d3ee'/><stop offset='100%' stop-color='#a855f7'/></linearGradient></defs><rect width='640' height='480' fill='url(#bgV)'/><circle cx='170' cy='160' r='160' fill='#22d3ee' fill-opacity='0.14'/><circle cx='490' cy='150' r='180' fill='#a855f7' fill-opacity='0.22'/><path d='M220,465 C225,365 415,365 420,465' fill='#1e293b'/><ellipse cx='320' cy='218' rx='76' ry='92' fill='#334155'/><path d='M240,188 C240,162 400,162 400,188 L404,228 C404,244 236,244 236,228 Z' fill='url(#visor)' stroke='#f8fafc' stroke-width='2'/><rect x='254' y='198' width='132' height='14' rx='7' fill='#0f172a'/><rect x='262' y='202' width='116' height='6' rx='3' fill='url(#glowC)'/><circle cx='206' cy='302' r='34' fill='none' stroke='#22d3ee' stroke-width='5' stroke-opacity='0.85'/><rect x='194' y='324' width='24' height='58' rx='10' fill='#cbd5e1'/><circle cx='434' cy='302' r='34' fill='none' stroke='#c084fc' stroke-width='5' stroke-opacity='0.85'/><rect x='422' y='324' width='24' height='58' rx='10' fill='#cbd5e1'/></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/** Generate offline-safe multi-layer SVG scenes (no overlay text bars) for Social Media feed posts and story viewer. */
export function createSocialPostArtwork(
  kind: 'office' | 'alps' | 'pizza' | 'skyline' | 'story'
): string {
  if (kind === 'office') {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'><defs><linearGradient id='skyO' x1='0%' y1='0%' x2='0%' y2='100%'><stop offset='0%' stop-color='#0f172a'/><stop offset='55%' stop-color='#1e3a5f'/><stop offset='100%' stop-color='#64748b'/></linearGradient><linearGradient id='winO' x1='0%' y1='0%' x2='0%' y2='100%'><stop offset='0%' stop-color='#fef3c7'/><stop offset='100%' stop-color='#f59e0b'/></linearGradient><linearGradient id='lawnO' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='#14532d'/><stop offset='100%' stop-color='#052e16'/></linearGradient></defs><rect width='800' height='450' fill='url(#skyO)'/><path d='M0 300 Q240 245 500 285 T800 270 V450 H0 Z' fill='#1e293b'/><path d='M0 345 L800 320 V450 H0 Z' fill='url(#lawnO)'/><rect x='255' y='132' width='225' height='108' rx='4' fill='#27272a' stroke='#09090b' stroke-width='2'/><rect x='272' y='146' width='112' height='80' fill='url(#winO)' fill-opacity='0.9'/><rect x='324' y='146' width='6' height='80' fill='#18181b'/><rect x='396' y='146' width='66' height='80' fill='#7c2d12'/><rect x='170' y='234' width='485' height='122' rx='4' fill='#18181b'/><rect x='186' y='246' width='178' height='96' fill='url(#winO)' fill-opacity='0.88'/><rect x='246' y='246' width='5' height='96' fill='#27272a'/><rect x='378' y='234' width='265' height='122' fill='#451a03' fill-opacity='0.92'/><rect x='402' y='254' width='196' height='82' fill='url(#winO)' fill-opacity='0.82'/><line x1='465' y1='254' x2='465' y2='336' stroke='#27272a' stroke-width='6'/><line x1='535' y1='254' x2='535' y2='336' stroke='#27272a' stroke-width='6'/><path d='M512 362 C518 280 510 185 496 90 L526 90 C536 185 538 280 544 362 Z' fill='#d6d3d1' fill-opacity='0.85'/><circle cx='490' cy='76' r='82' fill='#166534' fill-opacity='0.88'/><circle cx='560' cy='96' r='74' fill='#15803d' fill-opacity='0.84'/><circle cx='440' cy='105' r='58' fill='#14532d' fill-opacity='0.85'/></svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }
  if (kind === 'alps') {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'><defs><linearGradient id='skyA' x1='0%' y1='0%' x2='0%' y2='100%'><stop offset='0%' stop-color='#312e81'/><stop offset='45%' stop-color='#be185d'/><stop offset='78%' stop-color='#fb923c'/><stop offset='100%' stop-color='#fde047'/></linearGradient><linearGradient id='lakeA' x1='0%' y1='0%' x2='0%' y2='100%'><stop offset='0%' stop-color='#f97316' stop-opacity='0.55'/><stop offset='100%' stop-color='#1e1b4b'/></linearGradient></defs><rect width='800' height='450' fill='url(#skyA)'/><circle cx='545' cy='182' r='44' fill='#fef08a' fill-opacity='0.88'/><polygon points='0,310 140,175 280,260 410,130 570,255 685,160 800,285 800,320 0,320' fill='#1e293b'/><polygon points='140,175 186,216 144,210 105,220' fill='#f8fafc' fill-opacity='0.78'/><polygon points='410,130 472,186 418,178 364,194' fill='#f8fafc' fill-opacity='0.88'/><polygon points='685,160 736,212 690,202 642,216' fill='#f8fafc' fill-opacity='0.82'/><rect y='315' width='800' height='135' fill='url(#lakeA)'/><path d='M180 350 H620 M240 378 H560 M300 406 H510' stroke='#fde68a' stroke-opacity='0.35' stroke-width='3' stroke-linecap='round'/></svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }
  if (kind === 'pizza') {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'><defs><radialGradient id='tblP' cx='50%' cy='50%' r='65%'><stop offset='0%' stop-color='#44403c'/><stop offset='100%' stop-color='#1c1917'/></radialGradient><radialGradient id='crustP' cx='48%' cy='48%' r='52%'><stop offset='72%' stop-color='#d97706'/><stop offset='94%' stop-color='#b45309'/><stop offset='100%' stop-color='#78350f'/></radialGradient></defs><rect width='800' height='450' fill='url(#tblP)'/><circle cx='400' cy='225' r='176' fill='url(#crustP)'/><circle cx='400' cy='225' r='146' fill='#b91c1c'/><circle cx='348' cy='168' r='26' fill='#fef3c7' fill-opacity='0.94'/><circle cx='444' cy='158' r='28' fill='#fef3c7' fill-opacity='0.94'/><circle cx='398' cy='232' r='30' fill='#fef3c7' fill-opacity='0.94'/><circle cx='332' cy='270' r='25' fill='#fef3c7' fill-opacity='0.94'/><circle cx='462' cy='268' r='27' fill='#fef3c7' fill-opacity='0.94'/><ellipse cx='370' cy='198' rx='18' ry='10' transform='rotate(-24 370 198)' fill='#15803d'/><ellipse cx='438' cy='214' rx='18' ry='10' transform='rotate(32 438 214)' fill='#16a34a'/><ellipse cx='392' cy='290' rx='18' ry='10' transform='rotate(-12 392 290)' fill='#15803d'/><line x1='254' y1='225' x2='546' y2='225' stroke='#78350f' stroke-opacity='0.35' stroke-width='3'/><line x1='400' y1='79' x2='400' y2='371' stroke='#78350f' stroke-opacity='0.35' stroke-width='3'/></svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }
  if (kind === 'skyline') {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'><defs><linearGradient id='skyS' x1='0%' y1='0%' x2='0%' y2='100%'><stop offset='0%' stop-color='#090d16'/><stop offset='58%' stop-color='#1e1b4b'/><stop offset='100%' stop-color='#7c2d12'/></linearGradient></defs><rect width='800' height='450' fill='url(#skyS)'/><rect x='60' y='185' width='78' height='265' fill='#0f172a'/><rect x='158' y='120' width='92' height='330' fill='#111827'/><rect x='270' y='88' width='112' height='362' fill='#090d16'/><rect x='404' y='142' width='88' height='308' fill='#111827'/><rect x='512' y='102' width='104' height='348' fill='#0f172a'/><rect x='638' y='170' width='96' height='280' fill='#111827'/><g fill='#fbbf24' fill-opacity='0.78'><rect x='294' y='118' width='14' height='10'/><rect x='322' y='118' width='14' height='10'/><rect x='350' y='118' width='14' height='10'/><rect x='294' y='146' width='14' height='10'/><rect x='350' y='146' width='14' height='10'/><rect x='536' y='132' width='16' height='10'/><rect x='576' y='132' width='16' height='10'/><rect x='536' y='162' width='16' height='10'/><rect x='182' y='152' width='14' height='10'/><rect x='214' y='152' width='14' height='10'/><rect x='428' y='176' width='14' height='10'/><rect x='460' y='176' width='14' height='10'/></g></svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='450' height='800' viewBox='0 0 450 800'><defs><radialGradient id='stB' cx='50%' cy='36%' r='65%'><stop offset='0%' stop-color='#312e81'/><stop offset='52%' stop-color='#0f172a'/><stop offset='100%' stop-color='#050507'/></radialGradient></defs><rect width='450' height='800' fill='url(#stB)'/><circle cx='120' cy='240' r='140' fill='#38bdf8' fill-opacity='0.14'/><circle cx='340' cy='460' r='160' fill='#a855f7' fill-opacity='0.16'/></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/** Generate a crisp offline-safe inline SVG artwork data URL for demo cards and media previews. */
export function createDummyImage({
  title,
  subtitle,
  accent,
  bg,
  variant = 'product',
  width = 640,
  height = 400,
}: {
  title: string
  subtitle?: string
  accent?: string
  bg?: string
  variant?: DummyImageVariant
  width?: number
  height?: number
}): string {
  const palette = VARIANT_DEFAULTS[variant]
  const resolvedAccent = accent ?? palette.accent
  const resolvedBg = bg ?? palette.bg
  const safeTitle = escapeXml(title.slice(0, 34))
  const safeSubtitle = escapeXml((subtitle ?? palette.tag).slice(0, 40))

  const motif =
    variant === 'property'
      ? `<path d='M${Math.round(width * 0.28)} ${Math.round(height * 0.6)} L${Math.round(width * 0.5)} ${Math.round(height * 0.26)} L${Math.round(width * 0.72)} ${Math.round(height * 0.6)} V${Math.round(height * 0.78)} H${Math.round(width * 0.28)} Z' fill='${resolvedAccent}' fill-opacity='0.2' stroke='${resolvedAccent}' stroke-width='4' stroke-linejoin='round'/><rect x='${Math.round(width * 0.45)}' y='${Math.round(height * 0.55)}' width='${Math.round(width * 0.1)}' height='${Math.round(height * 0.23)}' rx='4' fill='${resolvedAccent}' fill-opacity='0.45'/>`
      : variant === 'food'
        ? `<circle cx='${Math.round(width * 0.5)}' cy='${Math.round(height * 0.5)}' r='${Math.round(Math.min(width, height) * 0.22)}' fill='${resolvedAccent}' fill-opacity='0.18' stroke='${resolvedAccent}' stroke-width='4'/><circle cx='${Math.round(width * 0.5)}' cy='${Math.round(height * 0.5)}' r='${Math.round(Math.min(width, height) * 0.11)}' fill='${resolvedAccent}' fill-opacity='0.38'/>`
        : variant === 'course'
          ? `<rect x='${Math.round(width * 0.24)}' y='${Math.round(height * 0.24)}' width='${Math.round(width * 0.52)}' height='${Math.round(height * 0.52)}' rx='16' fill='${resolvedAccent}' fill-opacity='0.16' stroke='${resolvedAccent}' stroke-width='3'/><polygon points='${Math.round(width * 0.46)},${Math.round(height * 0.41)} ${Math.round(width * 0.46)},${Math.round(height * 0.59)} ${Math.round(width * 0.59)},${Math.round(height * 0.5)}' fill='${resolvedAccent}'/>`
          : variant === 'document'
            ? `<rect x='${Math.round(width * 0.32)}' y='${Math.round(height * 0.18)}' width='${Math.round(width * 0.36)}' height='${Math.round(height * 0.64)}' rx='12' fill='${resolvedAccent}' fill-opacity='0.16' stroke='${resolvedAccent}' stroke-width='3'/><line x1='${Math.round(width * 0.38)}' y1='${Math.round(height * 0.36)}' x2='${Math.round(width * 0.62)}' y2='${Math.round(height * 0.36)}' stroke='${resolvedAccent}' stroke-width='4' stroke-linecap='round'/><line x1='${Math.round(width * 0.38)}' y1='${Math.round(height * 0.5)}' x2='${Math.round(width * 0.56)}' y2='${Math.round(height * 0.5)}' stroke='${resolvedAccent}' stroke-width='4' stroke-linecap='round'/><line x1='${Math.round(width * 0.38)}' y1='${Math.round(height * 0.64)}' x2='${Math.round(width * 0.52)}' y2='${Math.round(height * 0.64)}' stroke='${resolvedAccent}' stroke-width='4' stroke-linecap='round'/>`
            : variant === 'video'
              ? `<rect x='${Math.round(width * 0.22)}' y='${Math.round(height * 0.22)}' width='${Math.round(width * 0.56)}' height='${Math.round(height * 0.56)}' rx='18' fill='${resolvedAccent}' fill-opacity='0.16' stroke='${resolvedAccent}' stroke-width='3'/><polygon points='${Math.round(width * 0.45)},${Math.round(height * 0.38)} ${Math.round(width * 0.45)},${Math.round(height * 0.62)} ${Math.round(width * 0.61)},${Math.round(height * 0.5)}' fill='${resolvedAccent}'/>`
              : variant === 'archive'
                ? `<rect x='${Math.round(width * 0.26)}' y='${Math.round(height * 0.26)}' width='${Math.round(width * 0.48)}' height='${Math.round(height * 0.48)}' rx='12' fill='${resolvedAccent}' fill-opacity='0.18' stroke='${resolvedAccent}' stroke-width='3'/><rect x='${Math.round(width * 0.44)}' y='${Math.round(height * 0.26)}' width='${Math.round(width * 0.12)}' height='${Math.round(height * 0.48)}' fill='${resolvedAccent}' fill-opacity='0.28'/>`
                : variant === 'design'
                  ? `<circle cx='${Math.round(width * 0.42)}' cy='${Math.round(height * 0.46)}' r='${Math.round(Math.min(width, height) * 0.18)}' fill='${resolvedAccent}' fill-opacity='0.22' stroke='${resolvedAccent}' stroke-width='3'/><rect x='${Math.round(width * 0.46)}' y='${Math.round(height * 0.36)}' width='${Math.round(width * 0.2)}' height='${Math.round(height * 0.34)}' rx='10' fill='${resolvedAccent}' fill-opacity='0.24' stroke='${resolvedAccent}' stroke-width='3'/>`
                  : `<rect x='${Math.round(width * 0.28)}' y='${Math.round(height * 0.24)}' width='${Math.round(width * 0.44)}' height='${Math.round(height * 0.52)}' rx='24' fill='${resolvedAccent}' fill-opacity='0.18' stroke='${resolvedAccent}' stroke-width='3'/><circle cx='${Math.round(width * 0.62)}' cy='${Math.round(height * 0.38)}' r='${Math.round(Math.min(width, height) * 0.08)}' fill='${resolvedAccent}' fill-opacity='0.42'/>`

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'><title>${safeTitle} — ${safeSubtitle}</title><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='${resolvedBg}'/><stop offset='100%' stop-color='${resolvedAccent}' stop-opacity='0.24'/></linearGradient></defs><rect width='${width}' height='${height}' fill='url(#g)'/><circle cx='${Math.round(width * 0.85)}' cy='${Math.round(height * 0.18)}' r='${Math.round(height * 0.22)}' fill='${resolvedAccent}' fill-opacity='0.09'/>${motif}</svg>`

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
