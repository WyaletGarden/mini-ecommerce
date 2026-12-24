import axios from 'axios'
import { describe, expect, it } from 'vitest'

import { ApiError } from '@/services/api/api-error'
import { shouldRetryQuery } from '@/utils/query-retry'

function createApiError(kind: ApiError['kind'], status?: number): ApiError {
  return Object.assign(Object.create(ApiError.prototype), {
    name: 'ApiError',
    message: 'Test API error',
    kind,
    status,
  })
}

describe('shouldRetryQuery', () => {
  it.each(['network', 'timeout'] as const)('retries a %s error', (kind) => {
    expect(shouldRetryQuery(0, createApiError(kind))).toBe(true)
  })

  it.each([500, 502, 503])('retries HTTP %i', (status) => {
    expect(shouldRetryQuery(0, createApiError('http', status))).toBe(true)
  })

  it.each([400, 401, 403, 404, 429])('does not retry HTTP %i', (status) => {
    expect(shouldRetryQuery(0, createApiError('http', status))).toBe(false)
  })

  it('does not retry validation errors', () => {
    expect(shouldRetryQuery(0, createApiError('validation'))).toBe(false)
  })

  it('does not retry normalized cancellation errors', () => {
    expect(shouldRetryQuery(0, createApiError('cancelled'))).toBe(false)
  })

  it('does not retry Axios cancellation errors', () => {
    expect(shouldRetryQuery(0, new axios.CanceledError())).toBe(false)
  })

  it('does not retry unknown errors', () => {
    expect(shouldRetryQuery(0, new Error('Unexpected error'))).toBe(false)
  })

  it('stops retrying after reaching the retry limit', () => {
    expect(shouldRetryQuery(1, createApiError('network'))).toBe(false)
  })
})
