import axios from 'axios'

import type { ApiErrorKind } from '@/types/api.types'

interface ApiErrorOptions {
  kind: ApiErrorKind
  status?: number
  cause?: unknown
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number | undefined

  constructor(message: string, options: ApiErrorOptions) {
    super(message, { cause: options.cause })

    this.name = 'ApiError'
    this.kind = options.kind
    this.status = options.status
  }
}

function getResponseMessage(data: unknown): string | undefined {
  if (
    typeof data === 'object' &&
    data !== null &&
    'message' in data &&
    typeof data.message === 'string'
  ) {
    const message = data.message.trim()

    return message || undefined
  }

  return undefined
}

function getHttpErrorMessage(status: number): string {
  switch (status) {
    case 400:
      return 'Invalid request.'

    case 401:
      return 'Authentication is required.'

    case 403:
      return 'Access denied.'

    case 404:
      return 'The requested resource was not found.'

    case 429:
      return 'Too many requests. Please try again later.'

    default:
      if (status >= 500) {
        return 'A server error occurred. Please try again later.'
      }

      return `Request failed with status ${status}.`
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error
  }

  if (axios.isCancel(error)) {
    return new ApiError('Request was cancelled.', {
      kind: 'cancelled',
      cause: error,
    })
  }

  if (axios.isAxiosError<unknown>(error)) {
    if (error.code === 'ERR_CANCELED') {
      return new ApiError('Request was cancelled.', {
        kind: 'cancelled',
        cause: error,
      })
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError('The request timed out. Please try again.', {
        kind: 'timeout',
        cause: error,
      })
    }

    if (error.response) {
      const status = error.response.status

      const message = getResponseMessage(error.response.data) ?? getHttpErrorMessage(status)

      return new ApiError(message, {
        kind: 'http',
        status,
        cause: error,
      })
    }

    if (error.code === 'ERR_NETWORK' || error.request) {
      return new ApiError('Unable to connect to the server. Please check your connection.', {
        kind: 'network',
        cause: error,
      })
    }
  }

  return new ApiError('An unexpected error occurred.', {
    kind: 'unknown',
    cause: error,
  })
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

export function isNotFoundError(error: unknown): boolean {
  return isApiError(error) && error.kind === 'http' && error.status === 404
}

export function isCancelledError(error: unknown): boolean {
  return axios.isCancel(error) || (isApiError(error) && error.kind === 'cancelled')
}
