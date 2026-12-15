import { useNavigate, useRouter } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

type GeneralErrorProps = React.HTMLAttributes<HTMLDivElement> & {
  minimal?: boolean
  reset?: () => void
}

export function GeneralError({
  className,
  minimal = false,
  reset,
}: GeneralErrorProps) {
  const navigate = useNavigate()
  const { history } = useRouter()
  return (
    <div className={cn('min-h-svh w-full px-4', className)}>
      <div className='m-auto flex min-h-svh w-full flex-col items-center justify-center gap-2 py-8 text-center'>
        {!minimal && (
          <h1 className='text-[7rem] leading-tight font-bold'>500</h1>
        )}
        {minimal ? (
          <h1 className='text-xl font-semibold'>Something went wrong</h1>
        ) : (
          <h2 className='text-lg font-semibold'>Something went wrong</h2>
        )}
        <p className='text-center text-muted-foreground'>
          We apologize for the inconvenience. <br /> Please try again later.
        </p>
        {!minimal && (
          <div className='mt-6 flex flex-wrap justify-center gap-3'>
            <Button
              type='button'
              variant='outline'
              onClick={() => (reset ? reset() : window.location.reload())}
            >
              Try again
            </Button>
            <Button
              type='button'
              variant='outline'
              onClick={() => history.go(-1)}
            >
              Go Back
            </Button>
            <Button type='button' onClick={() => navigate({ to: '/' })}>
              Back to Home
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
