import { cn } from '@/lib/utils'

export type StatusTone =
  | 'success'
  | 'processing'
  | 'warning'
  | 'failed'
  | 'neutral'

const TONE_CLASSES: Record<StatusTone, { pill: string; dot: string }> = {
  success: {
    pill: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    dot: 'bg-emerald-500',
  },
  processing: {
    pill: 'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-400',
    dot: 'bg-sky-500',
  },
  warning: {
    pill: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400',
    dot: 'bg-amber-500',
  },
  failed: {
    pill: 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-400',
    dot: 'bg-rose-500',
  },
  neutral: {
    pill: 'border-border bg-muted/60 text-muted-foreground',
    dot: 'bg-muted-foreground',
  },
}

type StatusBadgeProps = {
  label: string
  tone?: StatusTone
  className?: string
}

export function StatusBadge({
  label,
  tone = 'neutral',
  className,
}: StatusBadgeProps) {
  const styles = TONE_CLASSES[tone]
  return (
    <span
      data-slot='status-badge'
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap capitalize',
        styles.pill,
        className
      )}
    >
      <span
        className={cn('size-1.5 shrink-0 rounded-full', styles.dot)}
        aria-hidden='true'
      />
      {label}
    </span>
  )
}
