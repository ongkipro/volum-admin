import { useState } from 'react'
import { Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { type FleetVehicle, getFleetStatusTone } from './logistics-data'

type RouteMapSvgProps = {
  vehicles: FleetVehicle[]
  selectedId?: string
  onSelectVehicle?: (id: string) => void
  className?: string
}

const CORRIDOR_HUBS = [
  { name: 'Port East', left: '12%', top: '79%' },
  { name: 'North Hub', left: '34%', top: '24%' },
  { name: 'Metro South', left: '72%', top: '84%' },
]

export function RouteMapSvg({
  vehicles,
  selectedId,
  onSelectVehicle,
  className,
}: RouteMapSvgProps) {
  const [zoom, setZoom] = useState(1)
  const [fullscreen, setFullscreen] = useState(false)

  const selected =
    vehicles.find((v) => v.id === selectedId) ?? vehicles[0] ?? null

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border bg-muted/20',
        fullscreen &&
          'fixed inset-4 z-50 flex flex-col bg-background shadow-2xl',
        className
      )}
    >
      <div className='flex items-center justify-between border-b bg-background/90 px-3 py-2 text-xs'>
        <span className='font-medium'>Metro Freight Corridor Map</span>
        <div className='flex items-center gap-1'>
          <Button
            type='button'
            size='icon'
            variant='ghost'
            aria-label='Zoom out map'
            className='size-8'
            onClick={() =>
              setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))
            }
          >
            <ZoomOut className='size-3.5' aria-hidden='true' />
          </Button>
          <Button
            type='button'
            size='icon'
            variant='ghost'
            aria-label='Reset map zoom'
            className='size-8'
            onClick={() => setZoom(1)}
          >
            <RotateCcw className='size-3.5' aria-hidden='true' />
          </Button>
          <Button
            type='button'
            size='icon'
            variant='ghost'
            aria-label='Zoom in map'
            className='size-8'
            onClick={() =>
              setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))
            }
          >
            <ZoomIn className='size-3.5' aria-hidden='true' />
          </Button>
          <Button
            type='button'
            size='icon'
            variant='ghost'
            aria-label={
              fullscreen ? 'Exit map fullscreen' : 'Enter map fullscreen'
            }
            className='size-8'
            onClick={() => setFullscreen((f) => !f)}
          >
            {fullscreen ? (
              <Minimize2 className='size-3.5' aria-hidden='true' />
            ) : (
              <Maximize2 className='size-3.5' aria-hidden='true' />
            )}
          </Button>
        </div>
      </div>

      <div className='relative flex-1 overflow-auto p-3'>
        <div
          className='relative mx-auto h-64 w-full overflow-hidden rounded-lg border bg-card transition-transform duration-150'
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <svg
            viewBox='0 0 640 310'
            aria-hidden='true'
            className='h-full w-full'
          >
            <defs>
              <pattern
                id='volum-grid'
                width='32'
                height='32'
                patternUnits='userSpaceOnUse'
              >
                <path
                  d='M 32 0 L 0 0 0 32'
                  fill='none'
                  stroke='var(--border)'
                  strokeWidth='0.6'
                />
              </pattern>
            </defs>
            <rect width='640' height='310' fill='url(#volum-grid)' rx='8' />

            <path
              d='M 100 245 Q 230 140 420 165 T 550 85'
              fill='none'
              stroke='var(--foreground)'
              strokeOpacity='0.25'
              strokeWidth='3'
              strokeDasharray='6 6'
            />
            <path
              d='M 145 235 L 240 120 L 420 165 L 520 255'
              fill='none'
              stroke='var(--foreground)'
              strokeWidth='2.5'
              strokeOpacity='0.55'
            />

            {vehicles.map((v) => {
              const isSelected = selected?.id === v.id
              const pinColor =
                v.status === 'delayed'
                  ? 'var(--destructive)'
                  : 'var(--foreground)'
              return (
                <g key={v.id}>
                  <circle
                    cx={v.x}
                    cy={v.y}
                    r={isSelected ? 14 : 10}
                    fill={pinColor}
                    opacity={isSelected ? 0.25 : 0.14}
                  />
                  <circle
                    cx={v.x}
                    cy={v.y}
                    r={5.5}
                    fill={pinColor}
                    stroke='var(--background)'
                    strokeWidth='2'
                  />
                </g>
              )
            })}
          </svg>

          {CORRIDOR_HUBS.map((hub) => (
            <span
              key={hub.name}
              className='pointer-events-none absolute rounded bg-background/85 px-1.5 py-0.5 text-xs font-medium text-muted-foreground'
              style={{ left: hub.left, top: hub.top }}
            >
              {hub.name}
            </span>
          ))}

          {vehicles.map((v) => {
            const isSelected = selected?.id === v.id
            return (
              <button
                key={v.id}
                type='button'
                onClick={() => onSelectVehicle?.(v.id)}
                className={cn(
                  'absolute -translate-y-1/2 rounded border px-1.5 py-0.5 text-xs font-semibold shadow-xs transition-colors',
                  isSelected
                    ? 'border-foreground bg-foreground text-background'
                    : 'bg-card text-foreground hover:bg-muted'
                )}
                style={{
                  left: `${Math.min(82, (v.x / 640) * 100 + 1.5)}%`,
                  top: `${(v.y / 310) * 100}%`,
                }}
              >
                {v.id}
              </button>
            )
          })}
        </div>

        {selected ? (
          <div className='mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-md border bg-background px-3 py-2 text-xs'>
            <div>
              <span className='font-semibold'>{selected.unit}</span> ·{' '}
              <span className='text-muted-foreground'>
                Driver: {selected.driver} ({selected.route})
              </span>
            </div>
            <div className='flex items-center gap-2'>
              <StatusBadge
                label={selected.status}
                tone={getFleetStatusTone(selected.status)}
              />
              <span className='font-medium tabular-nums'>
                ETA {selected.eta} · {selected.progress}%
              </span>
            </div>
          </div>
        ) : (
          <div className='mt-2.5 rounded-md border bg-background px-3 py-2 text-xs text-muted-foreground'>
            No fleet pins match the active map filter.
          </div>
        )}
      </div>
    </div>
  )
}
