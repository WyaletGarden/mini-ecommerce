import { AxiosError, AxiosHeaders, CanceledError } from 'axios'
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it } from 'vitest'

import {
  ApiError,
  isApiError,
  isCancelledError,
  isNotFoundError,
  normalizeApiError,
} from '@/services/api/api-error'

function createHttpError(status: number, data: unknown): AxiosError<unknown> {
  const config: InternalAxiosRequestConfig = {
    headers: new AxiosHeaders(),
  }

  const response: AxiosResponse<unknown> = {
    data,
    status,
    statusText: 'Error',
    headers: {},
    config,
  }

  return new AxiosError<unknown>(
    'Request failed',
    status >= 500 ? 'ERR_BAD_RESPONSE' : 'ERR_BAD_REQUEST',
    config,
    undefined,
    response,
  )
}

describe('ApiError', () => {
  it('creates an application error with the expected properties', () => {
    const error = new ApiError('Product not found.', {
      kind: 'http',
      status: 404,
    })

    expect(error.name).toBe('ApiError')
    expect(error.message).toBe('Product not found.')
    expect(error.kind).toBe('http')
    expect(error.status).toBe(404)
  })

  it('extends the built-in Error class', () => {
    const error = new ApiError('Unexpected error.', {
      kind: 'unknown',
    })

    expect(error).toBeInstanceOf(Error)
    expect(error).toBeInstanceOf(ApiError)
  })
})

describe('normalizeApiError', () => {
  it('returns an existing ApiError unchanged', () => {
    const original = new ApiError('Existing error.', {
      kind: 'http',
      status: 404,
    })

    expect(normalizeApiError(original)).toBe(original)
  })

  it('normalizes HTTP errors', () => {
    const original = createHttpError(400, {})

    const error = normalizeApiError(original)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.kind).toBe('http')
  })

  it('preserves HTTP status and original cause', () => {
    const original = createHttpError(503, {})

    const error = normalizeApiError(original)

    expect(error.status).toBe(503)
    expect(error.cause).toBe(original)
  })

  it('uses a valid API response message', () => {
    const original = createHttpError(404, {
      message: '  Product not found  ',
    })

    const error = normalizeApiError(original)

    expect(error.message).toBe('Product not found')
  })

  it.each([
    [400, 'Invalid request.'],
    [401, 'Authentication is required.'],
    [403, 'Access denied.'],
    [404, 'The requested resource was not found.'],
    [429, 'Too many requests. Please try again later.'],
    [500, 'A server error occurred. Please try again later.'],
    [418, 'Request failed with status 418.'],
  ])('uses a fallback message for HTTP %i', (status, expectedMessage) => {
    const error = normalizeApiError(createHttpError(status, {}))

    expect(error.message).toBe(expectedMessage)
    expect(error.status).toBe(status)
  })

  it('handles malformed error response bodies safely', () => {
    const invalidBodies: unknown[] = [
      null,
      undefined,
      '<html>Server error</html>',
      { message: 123 },
      { message: '' },
      { message: '   ' },
    ]

    for (const body of invalidBodies) {
      const error = normalizeApiError(createHttpError(404, body))

      expect(error.kind).toBe('http')
      expect(error.message).toBe('The requested resource was not found.')
    }
  })

  it('normalizes network errors', () => {
    const original = new AxiosError('Network Error', 'ERR_NETWORK')

    const error = normalizeApiError(original)

    expect(error.kind).toBe('network')
    expect(error.status).toBeUndefined()
    expect(error.cause).toBe(original)
  })

  it.each(['ECONNABORTED', 'ETIMEDOUT'])('normalizes timeout errors with code %s', (code) => {
    const original = new AxiosError('Request timeout', code)

    const error = normalizeApiError(original)

    expect(error.kind).toBe('timeout')
    expect(error.status).toBeUndefined()
    expect(error.cause).toBe(original)
  })

  it('normalizes Axios cancellation errors', () => {
    const original = new CanceledError('Cancelled')

    const error = normalizeApiError(original)

    expect(error.kind).toBe('cancelled')
    expect(error.cause).toBe(original)
  })

  it('recognizes the ERR_CANCELED error code', () => {
    const original = new AxiosError('Cancelled', 'ERR_CANCELED')

    expect(normalizeApiError(original).kind).toBe('cancelled')
  })

  it('normalizes unexpected JavaScript errors', () => {
    const original = new Error('Unexpected failure')

    const error = normalizeApiError(original)

    expect(error.kind).toBe('unknown')
    expect(error.cause).toBe(original)
  })

  it('handles non-Error thrown values safely', () => {
    const values: unknown[] = ['Unexpected failure', null, undefined, 123, {}]

    for (const value of values) {
      const error = normalizeApiError(value)

      expect(error.kind).toBe('unknown')
      expect(error.cause).toBe(value)
    }
  })

  it('does not classify Axios configuration errors as network errors', () => {
    const original = new AxiosError('Invalid configuration', 'ERR_BAD_OPTION_VALUE')

    expect(normalizeApiError(original).kind).toBe('unknown')
  })

  it('preserves existing validation errors', () => {
    const original = new ApiError('Invalid product response.', {
      kind: 'validation',
    })

    const error = normalizeApiError(original)

    expect(error).toBe(original)
    expect(error.kind).toBe('validation')
  })
})

describe('API error utilities', () => {
  it('identifies application errors', () => {
    const error = new ApiError('Network error.', {
      kind: 'network',
    })

    expect(isApiError(error)).toBe(true)
    expect(isApiError(new Error('Error'))).toBe(false)
    expect(isApiError(null)).toBe(false)
  })

  it('identifies HTTP 404 errors', () => {
    const notFound = new ApiError('Not found.', {
      kind: 'http',
      status: 404,
    })

    const serverError = new ApiError('Server error.', {
      kind: 'http',
      status: 500,
    })

    expect(isNotFoundError(notFound)).toBe(true)
    expect(isNotFoundError(serverError)).toBe(false)
    expect(isNotFoundError(null)).toBe(false)
  })

  it('identifies original and normalized cancellation errors', () => {
    const original = new CanceledError('Cancelled')

    const normalized = new ApiError('Request was cancelled.', {
      kind: 'cancelled',
    })

    expect(isCancelledError(original)).toBe(true)
    expect(isCancelledError(normalized)).toBe(true)
    expect(isCancelledError(new Error('Error'))).toBe(false)
    expect(isCancelledError(null)).toBe(false)
  })
})
