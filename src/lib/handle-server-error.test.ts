import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getHttpErrorStatus, handleServerError } from './handle-server-error'

const toastError = vi.hoisted(() => vi.fn())

vi.mock('sonner', () => ({
  toast: {
    error: toastError,
  },
}))

beforeEach(() => {
  vi.mocked(toastError).mockClear()
})

describe('getHttpErrorStatus', () => {
  it('extracts status from nested response or top-level status', () => {
    expect(getHttpErrorStatus({ response: { status: 401 } })).toBe(401)
    expect(getHttpErrorStatus({ status: 204 })).toBe(204)
    expect(getHttpErrorStatus(new Error('network'))).toBeUndefined()
    expect(getHttpErrorStatus(null)).toBeUndefined()
  })
})

describe('handleServerError', () => {
  it('shows a generic message when the error is not recognised', () => {
    handleServerError(new Error('network'))

    expect(toastError).toHaveBeenCalledWith('Something went wrong!')
  })

  it('maps a plain object with status 204 to the no-content message', () => {
    handleServerError({ status: 204 })

    expect(toastError).toHaveBeenCalledWith('No content.')
  })

  it('prefers the API title when the error includes response.data.title', () => {
    const error = {
      response: {
        status: 422,
        data: { title: 'Validation failed' },
      },
    }

    handleServerError(error)

    expect(toastError).toHaveBeenCalledWith('Validation failed')
  })

  it('falls back to the generic message when response has no data.title', () => {
    const error = {
      response: {
        status: 500,
        data: {},
      },
    }

    handleServerError(error)

    expect(toastError).toHaveBeenCalledWith('Something went wrong!')
  })

  it('falls back to the generic message when data.title is an empty string', () => {
    const error = {
      response: {
        status: 400,
        data: { title: '' },
      },
    }

    handleServerError(error)

    expect(toastError).toHaveBeenCalledWith('Something went wrong!')
  })

  it('logs the error to the console in development', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const err = new Error('logged')

    handleServerError(err)

    expect(log).toHaveBeenCalledTimes(1)
    expect(log).toHaveBeenCalledWith(err)

    log.mockRestore()
  })

  it('does not log the error to the console in production', () => {
    vi.stubEnv('DEV', false)

    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const err = new Error('not logged')

    handleServerError(err)

    expect(log).not.toHaveBeenCalled()

    log.mockRestore()
  })
})
