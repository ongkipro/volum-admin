import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'

type BarListItem = {
  label: string
  valueLabel: string
  percent: number
  sublabel?: string
}

type BarListProps = {
  items: BarListItem[]
  className?: string
}

export function BarList({ items, className }: BarListProps) {
  return (
    <ul className={cn('space-y-3', className)}>
      {items.map((item) => (
        <li key={item.label} className='space-y-1.5'>
          <div className='flex items-baseline justify-between gap-3 text-sm'>
            <div className='min-w-0 truncate font-medium'>
              {item.label}
              {item.sublabel && (
                <span className='ms-1.5 text-xs font-normal text-muted-foreground'>
                  {item.sublabel}
                </span>
              )}
            </div>
            <span className='shrink-0 text-xs font-medium tabular-nums'>
              {item.valueLabel}
            </span>
          </div>
          <Progress
            value={Math.min(100, Math.max(0, item.percent))}
            className='h-2'
          />
        </li>
      ))}
    </ul>
  )
}
