import { useEffect, useState } from 'react'
import { Download, Pause, Play, RotateCcw, Trash2, Volume2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader } from '@/components/dashboard/page-header'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { INITIAL_TTS_CLIPS, TTS_EXAMPLE_SCRIPTS } from './ai-data'

const WAVE_BARS = [
  24, 52, 76, 42, 88, 64, 92, 48, 70, 56, 82, 40, 68, 86, 54, 34,
]

const VOICE_OPTIONS = [
  'Aria · Neutral Studio',
  'Marcus · Deep Broadcast',
  'Raka · Warm Conversational',
]

function estimateClipDuration(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  const totalSeconds = Math.max(4, Math.min(90, Math.round(words / 2.4 || 8)))
  const mins = Math.floor(totalSeconds / 60)
  const secs = String(totalSeconds % 60).padStart(2, '0')
  return `${mins}:${secs}`
}

function writeWavString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i))
  }
}

function downloadClipWav(clip: { title: string }) {
  const sampleRate = 8000
  const numSamples = Math.round(sampleRate * 0.4)
  const buffer = new ArrayBuffer(44 + numSamples * 2)
  const view = new DataView(buffer)

  writeWavString(view, 0, 'RIFF')
  view.setUint32(4, 36 + numSamples * 2, true)
  writeWavString(view, 8, 'WAVE')
  writeWavString(view, 12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeWavString(view, 36, 'data')
  view.setUint32(40, numSamples * 2, true)

  for (let i = 0; i < numSamples; i++) {
    const sample = Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 0.2
    view.setInt16(44 + i * 2, Math.round(sample * 32767), true)
  }

  const slug =
    clip.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'speech-clip'
  const blob = new Blob([buffer], { type: 'audio/wav' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${slug}.wav`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
  toast.success(`Downloaded "${slug}.wav".`)
}

export function TextToSpeechApp() {
  const [script, setScript] = useState(TTS_EXAMPLE_SCRIPTS[0].text)
  const [selectedExample, setSelectedExample] = useState<string>(
    TTS_EXAMPLE_SCRIPTS[0].label
  )
  const [voice, setVoice] = useState(VOICE_OPTIONS[0])
  const [model, setModel] = useState('Volum Multilingual v2')
  const [speed, setSpeed] = useState(1.0)
  const [stability, setStability] = useState(65)
  const [similarity, setSimilarity] = useState(80)
  const [styleExag, setStyleExag] = useState(25)
  const [boost, setBoost] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(18)
  const [clips, setClips] = useState(INITIAL_TTS_CLIPS)
  const [activeClipId, setActiveClipId] = useState<string | null>(
    INITIAL_TTS_CLIPS[0]?.id ?? null
  )

  const activeClip =
    clips.find((c) => c.id === activeClipId) ?? clips[0] ?? null

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          setPlaying(false)
          return 0
        }
        return p + 5
      })
    }, 250)
    return () => window.clearInterval(timer)
  }, [playing])

  const handleGenerate = () => {
    if (!script.trim()) return
    const nextClip = {
      id: `clip-${Date.now()}`,
      title: script.trim().slice(0, 32),
      voice,
      duration: estimateClipDuration(script),
      created: 'Just now',
      scriptText: script.trim(),
    }
    setClips((prev) => [nextClip, ...prev])
    setActiveClipId(nextClip.id)
    setProgress(0)
    setPlaying(true)
    toast.success(`Synthesized audio clip with ${voice} (demo).`)
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='Text to Speech Studio'
          description='Adjust synthesis cadence, voice stability, and preview generated audio waveforms.'
        />

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-7'>
            <CardContent className='space-y-4 pt-6'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <Select
                  value={selectedExample}
                  onValueChange={(label) => {
                    const match = TTS_EXAMPLE_SCRIPTS.find(
                      (s) => s.label === label
                    )
                    if (match) {
                      setSelectedExample(label)
                      setScript(match.text)
                    }
                  }}
                >
                  <SelectTrigger
                    aria-label='Load example script'
                    className='h-8 w-56 text-xs'
                  >
                    <SelectValue placeholder='Load example script...' />
                  </SelectTrigger>
                  <SelectContent>
                    {TTS_EXAMPLE_SCRIPTS.map((ex) => (
                      <SelectItem key={ex.label} value={ex.label}>
                        {ex.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type='button'
                  size='sm'
                  variant='ghost'
                  onClick={() => {
                    setScript('')
                    setSelectedExample('')
                  }}
                >
                  Clear
                </Button>
              </div>

              <Textarea
                value={script}
                maxLength={5000}
                onChange={(e) => {
                  setScript(e.target.value)
                  if (selectedExample) setSelectedExample('')
                }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault()
                    handleGenerate()
                  }
                }}
                aria-label='Speech synthesis script'
                className='min-h-44 leading-relaxed'
                placeholder='Enter up to 5,000 characters to synthesize...'
              />

              <div className='flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground'>
                <span className='tabular-nums'>
                  {script.length.toLocaleString('en-US')} / 5,000 characters
                </span>
                <div className='flex items-center gap-2'>
                  <span className='hidden text-xs sm:inline'>
                    Est. {estimateClipDuration(script)} · Cmd/Ctrl+Enter
                  </span>
                  <Button
                    type='button'
                    disabled={!script.trim()}
                    onClick={handleGenerate}
                  >
                    Generate speech
                  </Button>
                </div>
              </div>

              <div className='space-y-3 rounded-lg border bg-muted/20 p-4'>
                {activeClip && (
                  <p className='truncate text-xs text-muted-foreground'>
                    <span className='font-medium text-foreground'>
                      Active clip:
                    </span>{' '}
                    {activeClip.title} · {activeClip.voice}
                  </p>
                )}
                <div className='flex items-center gap-3'>
                  <Button
                    type='button'
                    size='icon'
                    variant='default'
                    aria-label={playing ? 'Pause preview' : 'Play preview'}
                    onClick={() => setPlaying((p) => !p)}
                  >
                    {playing ? (
                      <Pause className='size-4' aria-hidden='true' />
                    ) : (
                      <Play className='size-4' aria-hidden='true' />
                    )}
                  </Button>
                  <div className='flex h-10 flex-1 items-end gap-1'>
                    {WAVE_BARS.map((h, i) => {
                      const active = (i / WAVE_BARS.length) * 100 <= progress
                      return (
                        <div
                          key={i}
                          className={`flex-1 rounded-sm transition-colors ${
                            active ? 'bg-primary' : 'bg-muted-foreground/25'
                          }`}
                          style={{ height: `${h}%` }}
                        />
                      )
                    })}
                  </div>
                </div>
                <Slider
                  aria-label='Audio playback position'
                  value={progress}
                  min={0}
                  max={100}
                  onValueChange={setProgress}
                />
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-5'>
            <CardContent className='pt-4'>
              <Tabs defaultValue='settings' className='space-y-4'>
                <TabsList className='grid w-full grid-cols-2'>
                  <TabsTrigger value='settings' className='h-8'>
                    Settings
                  </TabsTrigger>
                  <TabsTrigger value='history' className='h-8'>
                    History ({clips.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value='settings' className='space-y-4'>
                  <div className='space-y-1.5'>
                    <Label>Voice</Label>
                    <Select value={voice} onValueChange={setVoice}>
                      <SelectTrigger className='w-full'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {VOICE_OPTIONS.map((v) => (
                          <SelectItem key={v} value={v}>
                            {v}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className='space-y-1.5'>
                    <Label>Model</Label>
                    <Select value={model} onValueChange={setModel}>
                      <SelectTrigger className='w-full'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='Volum Multilingual v2'>
                          Volum Multilingual v2
                        </SelectItem>
                        <SelectItem value='Volum Turbo Low-Latency'>
                          Volum Turbo Low-Latency
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {[
                    {
                      id: 'tts-speed',
                      label: 'Speed',
                      val: speed,
                      min: 0.5,
                      max: 1.5,
                      step: 0.05,
                      suffix: 'x',
                      set: setSpeed,
                    },
                    {
                      id: 'tts-stability',
                      label: 'Stability',
                      val: stability,
                      min: 0,
                      max: 100,
                      step: 1,
                      suffix: '%',
                      set: setStability,
                    },
                    {
                      id: 'tts-similarity',
                      label: 'Similarity',
                      val: similarity,
                      min: 0,
                      max: 100,
                      step: 1,
                      suffix: '%',
                      set: setSimilarity,
                    },
                    {
                      id: 'tts-style',
                      label: 'Style exaggeration',
                      val: styleExag,
                      min: 0,
                      max: 100,
                      step: 1,
                      suffix: '%',
                      set: setStyleExag,
                    },
                  ].map((ctrl) => (
                    <div key={ctrl.id} className='space-y-1.5'>
                      <div className='flex justify-between text-xs'>
                        <Label htmlFor={ctrl.id}>{ctrl.label}</Label>
                        <span className='tabular-nums'>
                          {ctrl.val}
                          {ctrl.suffix}
                        </span>
                      </div>
                      <Slider
                        id={ctrl.id}
                        aria-label={ctrl.label}
                        min={ctrl.min}
                        max={ctrl.max}
                        step={ctrl.step}
                        value={ctrl.val}
                        onValueChange={ctrl.set}
                      />
                    </div>
                  ))}

                  <div className='flex items-center justify-between rounded-md border p-3'>
                    <Label htmlFor='speaker-boost'>Speaker boost</Label>
                    <Switch
                      id='speaker-boost'
                      checked={boost}
                      onCheckedChange={setBoost}
                    />
                  </div>

                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    className='w-full gap-1.5'
                    onClick={() => {
                      setSpeed(1.0)
                      setStability(65)
                      setSimilarity(80)
                      setStyleExag(25)
                      setBoost(true)
                    }}
                  >
                    <RotateCcw className='size-3.5' aria-hidden='true' />
                    Reset voice defaults
                  </Button>
                </TabsContent>

                <TabsContent value='history' className='space-y-2'>
                  {clips.map((clip) => (
                    <div
                      key={clip.id}
                      className='flex items-center justify-between gap-2 rounded-md border p-3 text-xs'
                    >
                      <div className='min-w-0'>
                        <div className='truncate font-semibold'>
                          {clip.title}
                        </div>
                        <div className='text-muted-foreground'>
                          {clip.voice} · {clip.duration} · {clip.created}
                        </div>
                      </div>
                      <div className='flex items-center gap-1'>
                        <Button
                          type='button'
                          size='icon'
                          variant={
                            activeClipId === clip.id && playing
                              ? 'secondary'
                              : 'ghost'
                          }
                          aria-label={`Play clip ${clip.title}`}
                          className='size-8'
                          onClick={() => {
                            if (activeClipId === clip.id && playing) {
                              setPlaying(false)
                              return
                            }
                            setActiveClipId(clip.id)
                            setScript(clip.scriptText)
                            setSelectedExample('')
                            setProgress(0)
                            setPlaying(true)
                          }}
                        >
                          {activeClipId === clip.id && playing ? (
                            <Pause className='size-3.5' aria-hidden='true' />
                          ) : (
                            <Volume2 className='size-3.5' aria-hidden='true' />
                          )}
                        </Button>
                        <Button
                          type='button'
                          size='icon'
                          variant='ghost'
                          aria-label={`Download clip ${clip.title}`}
                          className='size-8'
                          onClick={() => downloadClipWav(clip)}
                        >
                          <Download className='size-3.5' aria-hidden='true' />
                        </Button>
                        <Button
                          type='button'
                          size='icon'
                          variant='ghost'
                          aria-label={`Delete clip ${clip.title}`}
                          className='size-8 text-destructive'
                          onClick={() =>
                            setClips((prev) =>
                              prev.filter((c) => c.id !== clip.id)
                            )
                          }
                        >
                          <Trash2 className='size-3.5' aria-hidden='true' />
                        </Button>
                      </div>
                    </div>
                  ))}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}
