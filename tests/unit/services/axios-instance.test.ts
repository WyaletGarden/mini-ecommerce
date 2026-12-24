import axios, { AxiosError, CanceledError } from 'axios'

import { ApiError } from '@/services/api/api-error'

import { describe, expect, it } from 'vitest'

import { env } from '@/constants/env'
import { apiClient } from '@/services/api/axios-instance'

describe('Axios Instance', () => {
  it('uses the configured API base URL', () => {
    expect(apiClient.defaults.baseURL).toBe(env.API_BASE_URL)
  })

  it('uses a timeout of 10 seconds', () => {
    expect(apiClient.defaults.timeout).toBe(10_000)
  })

  it('accepts JSON responses', () => {
    expect(apiClient.defaults.headers.Accept).toBe('application/json')
  })

  it('constructs product listing URLs correctly', () => {
    const url = apiClient.getUri({
      url: '/products',
    })

    expect(url).toBe(`${env.API_BASE_URL}/products`)
  })

  it('serializes pagination parameters correctly', () => {
    const url = apiClient.getUri({
      url: '/products',
      params: {
        limit: 12,
        skip: 24,
      },
    })

    const parsedUrl = new URL(url)

    expect(parsedUrl.searchParams.get('limit')).toBe('12')
    expect(parsedUrl.searchParams.get('skip')).toBe('24')
  })

  it('serializes search parameters correctly', () => {
    const url = apiClient.getUri({
      url: '/products/search',
      params: {
        q: 'smart phone',
      },
    })

    const parsedUrl = new URL(url)

    expect(parsedUrl.pathname).toBe('/products/search')
    expect(parsedUrl.searchParams.get('q')).toBe('smart phone')
  })
})

describe('Axios Response Interceptor', () => {
  it('preserves successful Axios responses', async () => {
    const response = await apiClient.get<unknown>('/products', {
      adapter: async (config) => ({
        data: {
          products: [],
          total: 0,
          skip: 0,
          limit: 0,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }),
    })

    expect(response.status).toBe(200)
    expect(response.data).toEqual({
      products: [],
      total: 0,
      skip: 0,
      limit: 0,
    })
  })

  it('rejects failed requests with a normalized ApiError', async () => {
    const original = new AxiosError('Network Error', 'ERR_NETWORK')

    const request = apiClient.get('/products', {
      adapter: async () => {
        throw original
      },
    })

    await expect(request).rejects.toBeInstanceOf(ApiError)

    await expect(request).rejects.toMatchObject({
      kind: 'network',
      cause: original,
    })
  })

  it('preserves the original cancellation error', async () => {
    const original = new CanceledError('Cancelled')

    const request = apiClient.get('/products', {
      adapter: async () => {
        throw original
      },
    })

    await expect(request).rejects.toBe(original)
    await expect(request).rejects.toSatisfy((error: unknown) => axios.isCancel(error))
  })

  it('supports cancellation through AbortSignal', async () => {
    const controller = new AbortController()

    controller.abort()

    const request = apiClient.get('/products', {
      signal: controller.signal,
      adapter: async () => {
        throw new Error('Adapter should not be called')
      },
    })

    await expect(request).rejects.toSatisfy((error: unknown) => axios.isCancel(error))
  })
})
