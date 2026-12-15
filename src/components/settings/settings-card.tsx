import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type SettingsCardProps = {
  title: string
  description?: string
  headerAction?: React.ReactNode
  hint?: string
  isDirty?: boolean
  onReset?: () => void
  submitLabel?: string
  formId?: string
  submitDisabled?: boolean
  showFooter?: boolean
  className?: string
  children: React.ReactNode
}

export function SettingsCard({
  title,
  description,
  headerAction,
  hint,
  isDirty = false,
  onReset,
  submitLabel = 'Save changes',
  formId,
  submitDisabled,
  showFooter = true,
  className,
  children,
}: SettingsCardProps) {
  return (
    <Card
      className={cn(
        'min-w-0 gap-0 overflow-hidden py-0 shadow-none',
        className
      )}
    >
      <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-4 border-b py-5'>
        <div className='space-y-1'>
          <CardTitle className='text-base font-semibold'>{title}</CardTitle>
          {description && (
            <CardDescription className='text-sm'>{description}</CardDescription>
          )}
        </div>
        {headerAction}
      </CardHeader>
      <CardContent className='min-w-0 divide-y px-0'>{children}</CardContent>
      {showFooter && (
        <CardFooter className='flex flex-wrap items-center justify-between gap-3 border-t bg-muted/20 px-6 py-3.5'>
          <p className='text-xs text-muted-foreground'>
            {hint ?? 'Changes are saved to your demo profile preferences.'}
          </p>
          <div className='flex items-center gap-2'>
            {onReset && (
              <Button
                type='button'
                variant='ghost'
                size='sm'
                disabled={!isDirty}
                onClick={onReset}
              >
                Reset
              </Button>
            )}
            <Button
              type='submit'
              form={formId}
              size='sm'
              disabled={submitDisabled ?? !isDirty}
            >
              {submitLabel}
            </Button>
          </div>
        </CardFooter>
      )}
    </Card>
  )
}

type SettingsRowProps = {
  label: string
  description?: string
  htmlFor?: string
  className?: string
  children: React.ReactNode
}

export function SettingsRow({
  label,
  description,
  htmlFor,
  className,
  children,
}: SettingsRowProps) {
  return (
    <div
      className={cn(
        'grid gap-3 px-6 py-5 md:grid-cols-12 md:items-start md:gap-6',
        className
      )}
    >
      <div className='space-y-1 md:col-span-4'>
        {htmlFor ? (
          <label
            htmlFor={htmlFor}
            className='text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
          >
            {label}
          </label>
        ) : (
          <div className='text-sm leading-none font-medium'>{label}</div>
        )}
        {description && (
          <p className='text-xs leading-relaxed text-muted-foreground'>
            {description}
          </p>
        )}
      </div>
      <div className='md:col-span-8'>{children}</div>
    </div>
  )
}
