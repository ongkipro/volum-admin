import { useState } from 'react'
import { useNavigate, useRouter } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

export function MaintenanceError() {
  const navigate = useNavigate()
  const { history } = useRouter()
  const [detailsOpen, setDetailsOpen] = useState(false)

  return (
    <div className='min-h-svh w-full px-4'>
      <div className='m-auto flex min-h-svh w-full flex-col items-center justify-center gap-2 py-8'>
        <h1 className='text-[7rem] leading-tight font-bold'>503</h1>
        <span className='font-medium'>Website is under maintenance!</span>
        <p className='text-center text-muted-foreground'>
          The site is not available at the moment. <br />
          We&apos;ll be back online shortly.
        </p>
        <div className='mt-6 flex flex-wrap justify-center gap-3'>
          <Button
            type='button'
            variant='outline'
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((v) => !v)}
          >
            Learn more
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
        {detailsOpen && (
          <div className='mt-4 max-w-md rounded-lg border bg-muted/40 p-4 text-center text-xs text-muted-foreground'>
            <p className='font-medium text-foreground'>
              Scheduled infrastructure upgrade (approx. 15 minutes)
            </p>
            <p className='mt-1'>
              All workspace data, queued jobs, and configuration presets remain
              safely preserved. Next status check in 5 minutes.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
