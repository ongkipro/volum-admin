import { useId } from 'react'
import { cn } from '@/lib/utils'

export function AiOrb({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '')
  const ambientGlowId = `ai-orb-ambient-${uid}`
  const shellGradId = `ai-orb-shell-${uid}`
  const peachGlowId = `ai-orb-peach-${uid}`
  const violetGlowId = `ai-orb-violet-${uid}`
  const highlightId = `ai-orb-highlight-${uid}`

  return (
    <div
      aria-hidden='true'
      className={cn(
        'relative flex size-28 items-center justify-center rounded-full select-none sm:size-32',
        className
      )}
    >
      <svg
        viewBox='0 0 160 160'
        className='relative size-full overflow-visible drop-shadow-sm'
      >
        <defs>
          <radialGradient id={ambientGlowId} cx='50%' cy='50%' r='50%'>
            <stop offset='40%' stopColor='#f9a8d4' stopOpacity='0.28' />
            <stop offset='78%' stopColor='#c084fc' stopOpacity='0.14' />
            <stop offset='100%' stopColor='#c084fc' stopOpacity='0' />
          </radialGradient>
          <radialGradient id={shellGradId} cx='48%' cy='48%' r='54%'>
            <stop offset='0%' stopColor='#ffffff' stopOpacity='0.95' />
            <stop offset='55%' stopColor='#f7eefc' stopOpacity='0.92' />
            <stop offset='88%' stopColor='#f3d8f8' stopOpacity='0.88' />
            <stop offset='100%' stopColor='#e9b7f5' stopOpacity='0.82' />
          </radialGradient>
          <radialGradient id={peachGlowId} cx='26%' cy='24%' r='58%'>
            <stop offset='0%' stopColor='#ff8f66' stopOpacity='0.92' />
            <stop offset='42%' stopColor='#ffb199' stopOpacity='0.58' />
            <stop offset='100%' stopColor='#ffb199' stopOpacity='0' />
          </radialGradient>
          <radialGradient id={violetGlowId} cx='74%' cy='74%' r='58%'>
            <stop offset='0%' stopColor='#c084fc' stopOpacity='0.82' />
            <stop offset='46%' stopColor='#e879f9' stopOpacity='0.42' />
            <stop offset='100%' stopColor='#c084fc' stopOpacity='0' />
          </radialGradient>
          <radialGradient id={highlightId} cx='35%' cy='28%' r='32%'>
            <stop offset='0%' stopColor='#ffffff' stopOpacity='0.95' />
            <stop offset='60%' stopColor='#ffffff' stopOpacity='0.28' />
            <stop offset='100%' stopColor='#ffffff' stopOpacity='0' />
          </radialGradient>
        </defs>

        <circle cx='80' cy='80' r='78' fill={`url(#${ambientGlowId})`} />
        <circle cx='80' cy='80' r='70' fill={`url(#${shellGradId})`} />
        <circle cx='80' cy='80' r='70' fill={`url(#${peachGlowId})`} />
        <circle cx='80' cy='80' r='70' fill={`url(#${violetGlowId})`} />
        <ellipse
          cx='62'
          cy='52'
          rx='34'
          ry='22'
          transform='rotate(-20 62 52)'
          fill={`url(#${highlightId})`}
        />
        <circle
          cx='80'
          cy='80'
          r='69.5'
          fill='none'
          stroke='#ffffff'
          strokeOpacity='0.45'
          strokeWidth='1'
        />
      </svg>
    </div>
  )
}
