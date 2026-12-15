import { cn } from '@/lib/utils'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type KpiCardProps = {
  title: string
  subtitle?: string
  value: string
  delta?: string
  deltaTone?: 'positive' | 'negative' | 'neutral'
  icon?: React.ReactNode
  action?: React.ReactNode
  className?: string
  children?: React.ReactNode
}

export function KpiCard({
  title,
  subtitle,
  value,
  delta,
  deltaTone = 'neutral',
  icon,
  action,
  className,
  children,
}: KpiCardProps) {
  const deltaClass =
    deltaTone === 'positive'
      ? 'text-emerald-600 dark:text-emerald-400'
      : deltaTone === 'negative'
        ? 'text-rose-600 dark:text-rose-400'
        : 'text-muted-foreground'

  return (
    <Card className={cn('gap-3 shadow-none', className)}>
      <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-0'>
        <div className='space-y-1'>
          <CardTitle className='text-sm font-medium'>{title}</CardTitle>
          {subtitle && (
            <CardDescription className='text-xs'>{subtitle}</CardDescription>
          )}
        </div>
        {action ??
          (icon ? (
            <span className='text-muted-foreground' aria-hidden='true'>
              {icon}
            </span>
          ) : null)}
      </CardHeader>
      <CardContent className='space-y-3'>
        <div>
          <div className='text-2xl font-bold tracking-tight tabular-nums'>
            {value}
          </div>
          {delta && (
            <p className='mt-1 text-xs text-muted-foreground'>
              <span className={cn('font-medium', deltaClass)}>{delta}</span>
            </p>
          )}
        </div>
        {children}
      </CardContent>
    </Card>
  )
}
