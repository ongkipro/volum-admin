import { toast } from 'sonner'

type HttpErrorLike = {
  status?: unknown
  response?: {
    status?: unknown
    data?: {
      title?: unknown
    }
  }
}

export function getHttpErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined
  const candidate = error as HttpErrorLike
  const rawStatus = candidate.response?.status ?? candidate.status
  const parsed = Number(rawStatus)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined
}

function getHttpErrorTitle(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined
  const candidate = error as HttpErrorLike
  const title = candidate.response?.data?.title
  return typeof title === 'string' && title.length > 0 ? title : undefined
}

export function handleServerError(error: unknown) {
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.log(error)
  }

  let errMsg = 'Something went wrong!'

  if (getHttpErrorStatus(error) === 204) {
    errMsg = 'No content.'
  }

  const title = getHttpErrorTitle(error)
  if (title) {
    errMsg = title
  }

  toast.error(errMsg)
}
