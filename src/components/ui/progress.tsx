import * as React from 'react'
import { cn } from '@/lib/utils'

type ProgressProps = React.ComponentProps<'div'> & {
  value?: number
  max?: number
}

export function Progress({
  className,
  value = 0,
  max = 100,
  ...props
}: ProgressProps) {
  const safeMax = max > 0 ? max : 100
  const clamped = Math.min(Math.max(value, 0), safeMax)
  const percent = Math.round((clamped / safeMax) * 100)

  return (
    <div
      data-slot='progress'
      role='progressbar'
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      className={cn(
        'relative h-2 w-full overflow-hidden rounded-full bg-primary/15',
        className
      )}
      {...props}
    >
      <div
        className='h-full bg-primary transition-all duration-300'
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
