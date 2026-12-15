import { cn } from '@/lib/utils'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type ChartCardProps = {
  title: string
  description?: string
  caption: string
  action?: React.ReactNode
  className?: string
  contentClassName?: string
  children: React.ReactNode
}

export function ChartCard({
  title,
  description,
  caption,
  action,
  className,
  contentClassName,
  children,
}: ChartCardProps) {
  return (
    <Card className={cn('min-w-0 gap-4 shadow-none', className)}>
      <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3 space-y-0 pb-0'>
        <div className='min-w-0 space-y-1'>
          <CardTitle className='text-base font-semibold'>{title}</CardTitle>
          {description && (
            <CardDescription className='text-xs'>{description}</CardDescription>
          )}
        </div>
        {action && <div className='flex items-center gap-2'>{action}</div>}
      </CardHeader>
      <CardContent className={cn('min-w-0', contentClassName)}>
        <figure className='m-0 min-w-0'>
          <figcaption className='sr-only'>{caption}</figcaption>
          {children}
        </figure>
      </CardContent>
    </Card>
  )
}
