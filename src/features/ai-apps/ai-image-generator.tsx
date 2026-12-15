import { useMemo, useRef, useState } from 'react'
import { Download, Heart, RotateCcw, Sparkles, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader } from '@/components/dashboard/page-header'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { type GeneratedArtwork, INITIAL_ARTWORKS } from './ai-data'

const STYLES = [
  'Architectural Render',
  'Product Studio',
  'Vector Editorial',
  'Minimal Gradient',
]

type ArtworkAspect = GeneratedArtwork['aspect']

const ASPECT_CONFIG: Record<
  ArtworkAspect,
  { w: number; h: number; boxClass: string; frameClass: string }
> = {
  '1:1': {
    w: 320,
    h: 320,
    boxClass: 'size-3.5',
    frameClass: 'aspect-square w-full',
  },
  '16:9': {
    w: 320,
    h: 180,
    boxClass: 'h-2.5 w-4',
    frameClass: 'aspect-video w-full',
  },
  '4:3': {
    w: 320,
    h: 240,
    boxClass: 'h-3 w-4',
    frameClass: 'aspect-[4/3] w-full',
  },
  '3:2': {
    w: 320,
    h: 213,
    boxClass: 'h-2.5 w-4',
    frameClass: 'aspect-[3/2] w-full',
  },
  '9:16': {
    w: 180,
    h: 320,
    boxClass: 'h-4 w-2.5',
    frameClass: 'aspect-[9/16] max-h-72 mx-auto',
  },
}

const ASPECT_OPTIONS: ArtworkAspect[] = ['1:1', '16:9', '4:3', '3:2', '9:16']

const TOKEN_HEX_FALLBACK: Record<string, string> = {
  'var(--primary)': '#2563eb',
  'var(--chart-1)': '#3b82f6',
  'var(--chart-2)': '#10b981',
  'var(--chart-3)': '#f59e0b',
  'var(--chart-4)': '#8b5cf6',
  'var(--chart-5)': '#ec4899',
}

function buildStandaloneSvg(art: GeneratedArtwork) {
  const { w, h } = ASPECT_CONFIG[art.aspect]
  const c0 = TOKEN_HEX_FALLBACK[art.palette[0]] ?? '#3b82f6'
  const c1 = TOKEN_HEX_FALLBACK[art.palette[1]] ?? '#10b981'
  const c2 = TOKEN_HEX_FALLBACK[art.palette[2]] ?? '#f59e0b'
  const cfg = art.guidance ?? 7.5
  const cx = Math.round(w * 0.25 + (art.seed % Math.max(30, w * 0.3)))
  const cy = Math.round(h * 0.44)
  const r = Math.round(Math.min(w, h) * (0.2 + (cfg / 15) * 0.1))
  const rx = Math.round(w * 0.42 + (art.seed % 32))
  const ry = Math.round(h * 0.28)
  const box = Math.round(Math.min(w, h) * 0.42)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c0}" stop-opacity="0.32" />
      <stop offset="100%" stop-color="${c1}" stop-opacity="0.18" />
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="#0f172a" />
  <rect width="${w}" height="${h}" fill="url(#bg)" />
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${c0}" opacity="0.45" />
  <rect x="${rx}" y="${ry}" width="${box}" height="${box}" rx="18" fill="${c2}" opacity="0.42" />
  <text x="14" y="${h - 14}" fill="#e2e8f0" font-size="11" font-family="monospace">#${art.seed} · ${art.aspect} · CFG ${cfg}</text>
</svg>`
}

function triggerBlobDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function ArtworkSvg({ art }: { art: GeneratedArtwork }) {
  const { w, h, frameClass } = ASPECT_CONFIG[art.aspect]
  const cfg = art.guidance ?? 7.5
  const cx = Math.round(w * 0.24 + (art.seed % Math.max(24, w * 0.28)))
  const cy = Math.round(h * 0.44)
  const r = Math.round(Math.min(w, h) * (0.2 + (cfg / 15) * 0.1))
  const rectX = Math.round(w * 0.42 + (art.seed % 32))
  const rectY = Math.round(h * 0.28)
  const rectSize = Math.round(Math.min(w, h) * 0.42)
  const primaryOpacity = Number((0.22 + (cfg / 15) * 0.2).toFixed(2))

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio='xMidYMid slice'
      role='img'
      aria-label={art.prompt}
      className={cn('rounded-md border bg-muted/20', frameClass)}
    >
      <defs>
        <linearGradient id={`g-${art.id}`} x1='0%' y1='0%' x2='100%' y2='100%'>
          <stop
            offset='0%'
            stopColor={art.palette[0]}
            stopOpacity={primaryOpacity}
          />
          <stop offset='100%' stopColor={art.palette[1]} stopOpacity='0.16' />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#g-${art.id})`} />
      <circle cx={cx} cy={cy} r={r} fill={art.palette[0]} opacity='0.38' />
      <rect
        x={rectX}
        y={rectY}
        width={rectSize}
        height={rectSize}
        rx='18'
        fill={art.palette[2]}
        opacity='0.38'
      />
      <text
        x='14'
        y={h - 14}
        fill='var(--muted-foreground)'
        fontSize='10'
        fontFamily='monospace'
      >
        #{art.seed} · {art.aspect} · CFG {cfg}
      </text>
    </svg>
  )
}

export function AiImageGenerator() {
  const [prompt, setPrompt] = useState(
    'Minimalist matte anodized desk speaker under diffused daylight'
  )
  const [style, setStyle] = useState(STYLES[0])
  const [aspect, setAspect] = useState<ArtworkAspect>('1:1')
  const [batch, setBatch] = useState('2')
  const [guidance, setGuidance] = useState(7.5)
  const [settingsMode, setSettingsMode] = useState<'standard' | 'advanced'>(
    'standard'
  )
  const [seedOverride, setSeedOverride] = useState('')
  const [negativePrompt, setNegativePrompt] = useState('')
  const [artworks, setArtworks] = useState<GeneratedArtwork[]>(INITIAL_ARTWORKS)
  const [tab, setTab] = useState<'all' | 'favorites'>('all')
  const [search, setSearch] = useState('')
  const [lightbox, setLightbox] = useState<GeneratedArtwork | null>(null)
  const [mobileView, setMobileView] = useState<'create' | 'gallery'>('create')
  const seedCounterRef = useRef(5100)

  const favoriteCount = useMemo(
    () => artworks.filter((a) => a.favorite).length,
    [artworks]
  )

  const filtered = useMemo(
    () =>
      artworks.filter(
        (a) =>
          (tab === 'all' || a.favorite) &&
          a.prompt.toLowerCase().includes(search.toLowerCase())
      ),
    [artworks, tab, search]
  )

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, GeneratedArtwork[]>()
    for (const item of filtered) {
      const list = groups.get(item.dateGroup) ?? []
      list.push(item)
      groups.set(item.dateGroup, list)
    }
    return [...groups.entries()]
  }, [filtered])

  const handleDownloadArtwork = (art: GeneratedArtwork) => {
    triggerBlobDownload(
      `volum-render-${art.seed}.svg`,
      buildStandaloneSvg(art),
      'image/svg+xml;charset=utf-8'
    )
    toast.success(`Downloaded volum-render-${art.seed}.svg.`)
  }

  const handleDownloadAll = () => {
    if (filtered.length === 0) return
    const bundle = filtered.map((art) => ({
      id: art.id,
      seed: art.seed,
      aspect: art.aspect,
      style: art.style,
      guidance: art.guidance ?? 7.5,
      negativePrompt: art.negativePrompt,
      prompt: art.prompt,
      svg: buildStandaloneSvg(art),
    }))
    triggerBlobDownload(
      'volum-ai-studio-batch.json',
      JSON.stringify(bundle, null, 2),
      'application/json;charset=utf-8'
    )
    toast.success(`Downloaded bundle of ${filtered.length} renders.`)
  }

  const handleGenerate = () => {
    const clean = prompt.trim()
    if (!clean) return
    const count = Math.min(4, Math.max(1, Number(batch) || 1))
    const palettes: [string, string, string][] = [
      ['var(--primary)', 'var(--chart-2)', 'var(--chart-3)'],
      ['var(--chart-1)', 'var(--chart-3)', 'var(--chart-4)'],
    ]
    const baseSeed = Number.parseInt(seedOverride, 10)
    const cleanNegative = negativePrompt.trim() || undefined
    const created: GeneratedArtwork[] = Array.from(
      { length: count },
      (_, i) => {
        seedCounterRef.current += 137
        const nextSeed =
          !Number.isNaN(baseSeed) && baseSeed > 0
            ? baseSeed + i
            : 1000 + (seedCounterRef.current % 8999)
        return {
          id: `art-${Date.now()}-${i}`,
          prompt: clean,
          style,
          aspect,
          dateGroup: 'Today',
          seed: nextSeed,
          favorite: false,
          guidance,
          negativePrompt: cleanNegative,
          palette: palettes[i % palettes.length],
        }
      }
    )
    setArtworks((prev) => [...created, ...prev])
    setMobileView('gallery')
    toast.success(`Generated ${count} procedural artwork preview(s) (demo).`)
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='AI Image Studio'
          description='Procedural SVG asset composer with aspect presets, guidance controls, and date-grouped gallery.'
        />

        <div className='lg:hidden'>
          <Tabs
            value={mobileView}
            onValueChange={(v) => setMobileView(v as 'create' | 'gallery')}
          >
            <TabsList className='grid w-full grid-cols-2'>
              <TabsTrigger value='create'>Create</TabsTrigger>
              <TabsTrigger value='gallery'>
                Gallery ({artworks.length})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card
            className={cn(
              'h-fit shadow-none lg:col-span-4 lg:block',
              mobileView === 'create' ? 'block' : 'hidden'
            )}
          >
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
              <CardTitle className='text-base font-semibold'>Create</CardTitle>
              <div className='flex rounded-md border p-0.5 text-[11px]'>
                {(['standard', 'advanced'] as const).map((m) => (
                  <button
                    key={m}
                    type='button'
                    onClick={() => setSettingsMode(m)}
                    className={cn(
                      'rounded px-2 py-0.5 capitalize transition-colors',
                      settingsMode === m
                        ? 'bg-muted font-medium text-foreground'
                        : 'text-muted-foreground'
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-1.5'>
                <Label htmlFor='img-prompt'>Prompt</Label>
                <Textarea
                  id='img-prompt'
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className='min-h-24'
                />
              </div>
              <div className='space-y-1.5'>
                <Label>Style preset</Label>
                <Select value={style} onValueChange={setStyle}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STYLES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-1.5'>
                <Label className='text-xs'>Aspect ratio</Label>
                <div className='grid grid-cols-5 gap-1.5'>
                  {ASPECT_OPTIONS.map((ratio) => {
                    const { boxClass } = ASPECT_CONFIG[ratio]
                    return (
                      <Button
                        key={ratio}
                        type='button'
                        size='sm'
                        variant={aspect === ratio ? 'default' : 'outline'}
                        onClick={() => setAspect(ratio)}
                        className='flex h-auto flex-col gap-1 py-1.5 text-[11px]'
                      >
                        <span
                          className={cn(
                            'rounded-[2px] border border-current',
                            boxClass
                          )}
                          aria-hidden='true'
                        />
                        {ratio}
                      </Button>
                    )
                  })}
                </div>
              </div>
              <div className='grid grid-cols-2 gap-3'>
                <div className='space-y-1.5'>
                  <Label>Batch size</Label>
                  <Select value={batch} onValueChange={setBatch}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='1'>1 image</SelectItem>
                      <SelectItem value='2'>2 images</SelectItem>
                      <SelectItem value='4'>4 images</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-1.5'>
                  <div className='flex justify-between text-xs'>
                    <Label htmlFor='guidance-slider'>Guidance</Label>
                    <span className='tabular-nums'>{guidance}</span>
                  </div>
                  <Slider
                    id='guidance-slider'
                    aria-label='Guidance scale'
                    min={1}
                    max={15}
                    step={0.5}
                    value={guidance}
                    onValueChange={setGuidance}
                  />
                </div>
              </div>

              {settingsMode === 'advanced' && (
                <div className='space-y-3 rounded-md border bg-muted/30 p-3'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='img-seed' className='text-xs'>
                      Seed (optional)
                    </Label>
                    <Input
                      id='img-seed'
                      type='number'
                      value={seedOverride}
                      onChange={(e) => setSeedOverride(e.target.value)}
                      placeholder='Random seed'
                      className='h-8 text-xs'
                    />
                  </div>
                  <div className='space-y-1.5'>
                    <Label htmlFor='img-negative' className='text-xs'>
                      Negative prompt
                    </Label>
                    <Input
                      id='img-negative'
                      value={negativePrompt}
                      onChange={(e) => setNegativePrompt(e.target.value)}
                      placeholder='blurry, text artifacts, watermark'
                      className='h-8 text-xs'
                    />
                  </div>
                </div>
              )}

              <div className='flex gap-2 pt-2'>
                <Button
                  type='button'
                  className='flex-1 gap-1.5'
                  onClick={handleGenerate}
                >
                  <Sparkles className='size-4' aria-hidden='true' />
                  Generate
                </Button>
                <Button
                  type='button'
                  variant='outline'
                  aria-label='Reset image prompt'
                  onClick={() => {
                    setPrompt('')
                    setGuidance(7.5)
                    setSeedOverride('')
                    setNegativePrompt('')
                  }}
                >
                  <RotateCcw className='size-4' aria-hidden='true' />
                </Button>
              </div>
            </CardContent>
          </Card>

          <div
            className={cn(
              'min-w-0 space-y-4 lg:col-span-8 lg:block',
              mobileView === 'gallery' ? 'block' : 'hidden'
            )}
          >
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <Tabs
                value={tab}
                onValueChange={(v) => setTab(v as 'all' | 'favorites')}
              >
                <TabsList>
                  <TabsTrigger value='all'>All ({artworks.length})</TabsTrigger>
                  <TabsTrigger value='favorites'>
                    Favorites ({favoriteCount})
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <div className='flex w-full flex-wrap items-center gap-2 sm:w-auto'>
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder='Search prompts...'
                  aria-label='Search generated artworks'
                  className='h-9 flex-1 sm:w-52'
                />
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  disabled={filtered.length === 0}
                  onClick={handleDownloadAll}
                  className='h-9 gap-1.5'
                >
                  <Download className='size-3.5' aria-hidden='true' />
                  Download all
                </Button>
              </div>
            </div>

            {groupedByDate.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No artworks match your filter'
                description='Try switching back to All or generating a fresh render.'
                actionLabel='Reset filters'
                onAction={() => {
                  setTab('all')
                  setSearch('')
                }}
              />
            ) : (
              groupedByDate.map(([dateLabel, groupItems]) => (
                <div key={dateLabel} className='space-y-2.5'>
                  <h2 className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                    {dateLabel}
                  </h2>
                  <div className='grid gap-4 sm:grid-cols-2'>
                    {groupItems.map((art) => (
                      <Card key={art.id} className='shadow-none'>
                        <CardContent className='space-y-3 pt-4'>
                          <button
                            type='button'
                            onClick={() => setLightbox(art)}
                            className='block w-full text-start'
                          >
                            <ArtworkSvg art={art} />
                          </button>
                          <p className='line-clamp-2 text-xs font-medium'>
                            {art.prompt}
                          </p>
                          <div className='flex items-center justify-between gap-2'>
                            <Badge variant='secondary'>{art.style}</Badge>
                            <div className='flex items-center gap-1'>
                              <Button
                                type='button'
                                size='icon'
                                variant='ghost'
                                aria-label={`Favorite artwork ${art.seed}`}
                                className='size-7'
                                onClick={() =>
                                  setArtworks((prev) =>
                                    prev.map((item) =>
                                      item.id === art.id
                                        ? { ...item, favorite: !item.favorite }
                                        : item
                                    )
                                  )
                                }
                              >
                                <Heart
                                  className={cn(
                                    'size-3.5',
                                    art.favorite && 'fill-current text-rose-500'
                                  )}
                                  aria-hidden='true'
                                />
                              </Button>
                              <Button
                                type='button'
                                size='icon'
                                variant='ghost'
                                aria-label={`Download artwork ${art.seed}`}
                                className='size-7'
                                onClick={() => handleDownloadArtwork(art)}
                              >
                                <Download
                                  className='size-3.5'
                                  aria-hidden='true'
                                />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <Dialog open={Boolean(lightbox)} onOpenChange={() => setLightbox(null)}>
          <DialogContent>
            {lightbox && (
              <>
                <DialogHeader>
                  <DialogTitle>Render #{lightbox.seed}</DialogTitle>
                  <DialogDescription>{lightbox.prompt}</DialogDescription>
                </DialogHeader>
                <ArtworkSvg art={lightbox} />
                {lightbox.negativePrompt && (
                  <p className='text-xs text-muted-foreground'>
                    <span className='font-medium text-foreground'>
                      Negative prompt:
                    </span>{' '}
                    {lightbox.negativePrompt}
                  </p>
                )}
                <DialogFooter className='flex-wrap gap-2'>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => {
                      setPrompt(lightbox.prompt)
                      setStyle(lightbox.style)
                      setAspect(lightbox.aspect)
                      setGuidance(lightbox.guidance ?? 7.5)
                      setNegativePrompt(lightbox.negativePrompt ?? '')
                      setLightbox(null)
                      toast.success('Loaded prompt into composer.')
                    }}
                  >
                    Use prompt
                  </Button>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => handleDownloadArtwork(lightbox)}
                  >
                    <Download className='me-1.5 size-3.5' />
                    Download
                  </Button>
                  <Button
                    type='button'
                    variant='destructive'
                    size='sm'
                    onClick={() => {
                      setArtworks((prev) =>
                        prev.filter((item) => item.id !== lightbox.id)
                      )
                      setLightbox(null)
                      toast.info(`Deleted render #${lightbox.seed}.`)
                    }}
                  >
                    <Trash2 className='me-1.5 size-3.5' />
                    Delete
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
