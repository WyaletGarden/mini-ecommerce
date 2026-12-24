import { CanceledError } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ApiError } from '@/services/api/api-error'
import { apiClient } from '@/services/api/axios-instance'
import { getCategories } from '@/services/category.service'

import type { Category } from '@/types/category.types'

vi.mock('@/services/api/axios-instance', () => ({
  apiClient: {
    get: vi.fn(),
  },
}))

const mockGet = vi.mocked(apiClient.get)

const mockCategories: Category[] = [
  {
    slug: 'beauty',
    name: 'Beauty',
    url: 'https://dummyjson.com/products/category/beauty',
  },
  {
    slug: 'smartphones',
    name: 'Smartphones',
    url: 'https://dummyjson.com/products/category/smartphones',
  },
]

beforeEach(() => {
  mockGet.mockReset()

  mockGet.mockResolvedValue({
    data: mockCategories,
  })
})

describe('getCategories', () => {
  it('gets categories from the correct endpoint', async () => {
    await getCategories()

    expect(mockGet).toHaveBeenCalledTimes(1)

    expect(mockGet).toHaveBeenCalledWith('/products/categories', {
      signal: undefined,
    })
  })

  it('returns the category response body', async () => {
    const result = await getCategories()

    expect(result).toEqual(mockCategories)
  })

  it('returns a valid empty category array', async () => {
    mockGet.mockResolvedValue({
      data: [],
    })

    await expect(getCategories()).resolves.toEqual([])
  })

  it('forwards AbortSignal to Axios', async () => {
    const { signal } = new AbortController()

    await getCategories(signal)

    expect(mockGet).toHaveBeenCalledWith('/products/categories', { signal })
  })
})

describe('Category Service error propagation', () => {
  it('propagates HTTP errors', async () => {
    const error = new ApiError('Service unavailable.', {
      kind: 'http',
      status: 503,
    })

    mockGet.mockRejectedValue(error)

    await expect(getCategories()).rejects.toBe(error)
  })

  it('propagates network errors', async () => {
    const error = new ApiError('Network error.', {
      kind: 'network',
    })

    mockGet.mockRejectedValue(error)

    await expect(getCategories()).rejects.toBe(error)
  })

  it('propagates timeout errors', async () => {
    const error = new ApiError('Request timed out.', {
      kind: 'timeout',
    })

    mockGet.mockRejectedValue(error)

    await expect(getCategories()).rejects.toBe(error)
  })

  it('preserves cancellation errors', async () => {
    const error = new CanceledError('Cancelled')

    mockGet.mockRejectedValue(error)

    await expect(getCategories()).rejects.toBe(error)
  })
})

describe('Category Service runtime validation', () => {
  it('rejects a non-array categories response', async () => {
    mockGet.mockResolvedValue({
      data: {
        categories: mockCategories,
      },
    })

    await expect(getCategories()).rejects.toMatchObject({
      kind: 'validation',
    })
  })

  it('rejects categories with invalid fields', async () => {
    mockGet.mockResolvedValue({
      data: [
        {
          slug: '',
          name: 'Invalid Category',
          url: 'invalid-url',
        },
      ],
    })

    await expect(getCategories()).rejects.toMatchObject({
      kind: 'validation',
    })
  })

  it('rejects duplicate category slugs', async () => {
    mockGet.mockResolvedValue({
      data: [...mockCategories, mockCategories[0]],
    })

    await expect(getCategories()).rejects.toMatchObject({
      kind: 'validation',
    })
  })

  it('returns parsed categories without unknown fields', async () => {
    mockGet.mockResolvedValue({
      data: mockCategories.map((category) => ({
        ...category,
        extraField: 'Unexpected data',
      })),
    })

    const result = await getCategories()

    expect(result).toEqual(mockCategories)
  })
})
