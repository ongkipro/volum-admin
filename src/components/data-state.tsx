import { AlertCircle, Inbox, SearchX, ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

type DataStateVariant =
  | 'loading'
  | 'empty'
  | 'filtered-empty'
  | 'error'
  | 'forbidden'

type DataStateProps = {
  variant: DataStateVariant
  title?: string
  description?: string
  actionLabel?: string
  onAction?: () => void
  skeletonRows?: number
  className?: string
}

const defaults: Record<
  Exclude<DataStateVariant, 'loading'>,
  { title: string; description: string; actionLabel?: string }
> = {
  empty: {
    title: 'No records yet',
    description: 'Records will appear here once created or imported.',
  },
  'filtered-empty': {
    title: 'No matching results',
    description: 'Try adjusting or clearing your active search and filters.',
    actionLabel: 'Reset filters',
  },
  error: {
    title: 'Failed to load data',
    description: 'Something went wrong while fetching records. Please retry.',
    actionLabel: 'Retry',
  },
  forbidden: {
    title: 'Access denied',
    description:
      'Your account does not have permission to view this resource. Contact an administrator to request access.',
  },
}

const icons: Record<
  Exclude<DataStateVariant, 'loading'>,
  React.ComponentType<{ className?: string }>
> = {
  empty: Inbox,
  'filtered-empty': SearchX,
  error: AlertCircle,
  forbidden: ShieldAlert,
}

export function DataState({
  variant,
  title,
  description,
  actionLabel,
  onAction,
  skeletonRows = 5,
  className,
}: DataStateProps) {
  if (variant === 'loading') {
    return (
      <div
        role='status'
        aria-live='polite'
        aria-label={title ?? 'Loading data'}
        className={cn('space-y-2.5 py-4', className)}
      >
        {Array.from({ length: skeletonRows }, (_, index) => (
          <Skeleton key={index} className='h-9 w-full' />
        ))}
        <span className='sr-only'>{title ?? 'Loading data'}</span>
      </div>
    )
  }

  const Icon = icons[variant]
  const resolvedTitle = title ?? defaults[variant].title
  const resolvedDescription = description ?? defaults[variant].description
  const resolvedActionLabel = actionLabel ?? defaults[variant].actionLabel

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex flex-col items-center justify-center gap-2 py-8 text-center',
        className
      )}
    >
      <Icon
        aria-hidden='true'
        className={cn(
          'size-8 text-muted-foreground',
          variant === 'error' && 'text-destructive'
        )}
      />
      <p className='text-sm font-medium'>{resolvedTitle}</p>
      <p className='max-w-md text-xs text-muted-foreground'>
        {resolvedDescription}
      </p>
      {onAction && resolvedActionLabel ? (
        <Button
          type='button'
          variant='outline'
          size='sm'
          className='mt-2'
          onClick={onAction}
        >
          {resolvedActionLabel}
        </Button>
      ) : null}
    </div>
  )
}
