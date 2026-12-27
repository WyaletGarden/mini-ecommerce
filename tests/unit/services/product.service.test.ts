import { CanceledError } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ApiError } from '@/services/api/api-error'
import { apiClient } from '@/services/api/axios-instance'

import {
  getProductById,
  getProducts,
  getProductsByCategory,
  getProductsForListing,
  searchProducts,
} from '@/services/product.service'

import type { Product, ProductsResponse } from '@/types/product.types'

vi.mock('@/services/api/axios-instance', () => ({
  apiClient: {
    get: vi.fn(),
  },
}))

const mockGet = vi.mocked(apiClient.get)

const mockProduct: Product = {
  id: 1,
  title: 'Test Smartphone',
  description: 'A smartphone for testing.',
  category: 'smartphones',
  price: 499.99,
  rating: 4.5,
  stock: 20,
  thumbnail: 'https://example.com/thumbnail.png',
  images: ['https://example.com/product.png'],
}

const mockProductsResponse: ProductsResponse = {
  products: [mockProduct],
  total: 1,
  skip: 0,
  limit: 12,
}

beforeEach(() => {
  mockGet.mockReset()

  mockGet.mockResolvedValue({
    data: mockProductsResponse,
  })
})

describe('getProducts', () => {
  it('gets products with default pagination', async () => {
    const result = await getProducts()

    expect(mockGet).toHaveBeenCalledWith('/products', {
      params: {
        limit: 12,
        skip: 0,
      },
      signal: undefined,
    })

    expect(result).toEqual(mockProductsResponse)
  })

  it('supports custom pagination', async () => {
    await getProducts({
      limit: 6,
      skip: 12,
    })

    expect(mockGet).toHaveBeenCalledWith('/products', {
      params: {
        limit: 6,
        skip: 12,
      },
      signal: undefined,
    })
  })

  it('preserves a limit of zero', async () => {
    await getProducts({ limit: 0 })

    expect(mockGet).toHaveBeenCalledWith('/products', {
      params: {
        limit: 0,
        skip: 0,
      },
      signal: undefined,
    })
  })

  it.each(['asc', 'desc'] as const)('supports price sorting in %s order', async (order) => {
    await getProducts({
      sortBy: 'price',
      order,
    })

    expect(mockGet).toHaveBeenCalledWith('/products', {
      params: {
        limit: 12,
        skip: 0,
        sortBy: 'price',
        order,
      },
      signal: undefined,
    })
  })

  it('defaults to ascending order when sortBy is provided', async () => {
    await getProducts({ sortBy: 'price' })

    expect(mockGet).toHaveBeenCalledWith('/products', {
      params: {
        limit: 12,
        skip: 0,
        sortBy: 'price',
        order: 'asc',
      },
      signal: undefined,
    })
  })

  it.each([-1, 1.5, NaN])('rejects an invalid limit: %s', async (limit) => {
    await expect(getProducts({ limit })).rejects.toMatchObject({
      kind: 'validation',
    })

    expect(mockGet).not.toHaveBeenCalled()
  })

  it.each([-1, 1.5])('rejects an invalid skip: %s', async (skip) => {
    await expect(getProducts({ skip })).rejects.toMatchObject({
      kind: 'validation',
    })

    expect(mockGet).not.toHaveBeenCalled()
  })

  it('returns a valid empty product collection', async () => {
    const emptyResponse: ProductsResponse = {
      products: [],
      total: 0,
      skip: 0,
      limit: 12,
    }

    mockGet.mockResolvedValue({
      data: emptyResponse,
    })

    await expect(getProducts()).resolves.toEqual(emptyResponse)
  })
})

describe('getProductById', () => {
  it('gets a product by ID', async () => {
    mockGet.mockResolvedValue({
      data: mockProduct,
    })

    const result = await getProductById(1)

    expect(mockGet).toHaveBeenCalledWith('/products/1', {
      signal: undefined,
    })

    expect(result).toEqual(mockProduct)
  })

  it.each([0, -1, 1.5, NaN, Infinity])('rejects an invalid product ID: %s', async (id) => {
    await expect(getProductById(id)).rejects.toMatchObject({
      kind: 'validation',
    })

    expect(mockGet).not.toHaveBeenCalled()
  })
})

describe('searchProducts', () => {
  it('searches products by keyword', async () => {
    const result = await searchProducts('phone')

    expect(mockGet).toHaveBeenCalledWith('/products/search', {
      params: {
        limit: 12,
        skip: 0,
        q: 'phone',
      },
      signal: undefined,
    })

    expect(result).toEqual(mockProductsResponse)
  })

  it('trims the search keyword', async () => {
    await searchProducts('  phone  ')

    expect(mockGet).toHaveBeenCalledWith('/products/search', {
      params: {
        limit: 12,
        skip: 0,
        q: 'phone',
      },
      signal: undefined,
    })
  })

  it('rejects an empty search keyword', async () => {
    await expect(searchProducts('   ')).rejects.toMatchObject({
      kind: 'validation',
    })

    expect(mockGet).not.toHaveBeenCalled()
  })

  it('supports search with pagination and sorting', async () => {
    await searchProducts('phone', {
      limit: 6,
      skip: 12,
      sortBy: 'price',
      order: 'desc',
    })

    expect(mockGet).toHaveBeenCalledWith('/products/search', {
      params: {
        limit: 6,
        skip: 12,
        sortBy: 'price',
        order: 'desc',
        q: 'phone',
      },
      signal: undefined,
    })
  })
})

describe('getProductsByCategory', () => {
  it('gets products by category slug', async () => {
    const result = await getProductsByCategory('smartphones')

    expect(mockGet).toHaveBeenCalledWith('/products/category/smartphones', {
      params: {
        limit: 12,
        skip: 0,
      },
      signal: undefined,
    })

    expect(result).toEqual(mockProductsResponse)
  })

  it('trims the category slug', async () => {
    await getProductsByCategory('  smartphones  ')

    expect(mockGet).toHaveBeenCalledWith('/products/category/smartphones', {
      params: {
        limit: 12,
        skip: 0,
      },
      signal: undefined,
    })
  })

  it('encodes the category slug', async () => {
    await getProductsByCategory('home & living')

    expect(mockGet).toHaveBeenCalledWith('/products/category/home%20%26%20living', {
      params: {
        limit: 12,
        skip: 0,
      },
      signal: undefined,
    })
  })

  it('rejects an empty category slug', async () => {
    await expect(getProductsByCategory('   ')).rejects.toMatchObject({
      kind: 'validation',
    })

    expect(mockGet).not.toHaveBeenCalled()
  })

  it('supports category pagination and sorting', async () => {
    await getProductsByCategory('smartphones', {
      limit: 6,
      skip: 12,
      sortBy: 'price',
      order: 'asc',
    })

    expect(mockGet).toHaveBeenCalledWith('/products/category/smartphones', {
      params: {
        limit: 6,
        skip: 12,
        sortBy: 'price',
        order: 'asc',
      },
      signal: undefined,
    })
  })
})

describe('getProductsForListing', () => {
  const makeCandidates = () => {
    const phones = Array.from({ length: 25 }, (_, index) => ({
      ...mockProduct,
      id: index + 1,
      title: `Phone ${index + 1}`,
      category: 'smartphones',
      price: index + 1,
    }))
    phones.splice(6, 0, { ...mockProduct, id: 101, title: 'Other', category: 'tablets', price: 0 })
    phones.splice(19, 0, {
      ...mockProduct,
      id: 102,
      title: 'Other',
      category: 'tablets',
      price: 99,
    })
    return phones
  }

  const mockCompleteCandidates = (products: Product[]) => {
    mockGet.mockResolvedValueOnce({
      data: { products, total: products.length, skip: 0, limit: 0 },
    })
  }

  it('filters category candidates before pagination and recalculates total', async () => {
    mockCompleteCandidates(makeCandidates())
    const result = await getProductsForListing({
      q: 'phone',
      category: 'smartphones',
      sort: null,
      page: 1,
    })

    expect(mockGet).toHaveBeenCalledWith('/products/search', {
      params: { limit: 0, skip: 0, q: 'phone' },
      signal: undefined,
    })
    expect(result.total).toBe(25)
    expect(result.skip).toBe(0)
    expect(result.limit).toBe(12)
    expect(result.products.map((product) => product.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ])
  })

  it.each([
    ['asc', [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]],
    ['desc', [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2]],
  ] as const)(
    'sorts the complete filtered set by price %s before page 2',
    async (order, expectedIds) => {
      mockCompleteCandidates(makeCandidates())
      const result = await getProductsForListing({
        q: 'phone',
        category: 'smartphones',
        sort: { sortBy: 'price', order },
        page: 2,
      })

      expect(result.total).toBe(25)
      expect(result.skip).toBe(12)
      expect(result.products.map((product) => product.id)).toEqual(expectedIds)
    },
  )

  it('keeps adjacent pages complete and disjoint for both sort directions', async () => {
    for (const order of ['asc', 'desc'] as const) {
      const allIds = []
      for (const page of [1, 2, 3]) {
        mockCompleteCandidates(makeCandidates())
        const response = await getProductsForListing({
          q: 'phone',
          category: 'smartphones',
          sort: { sortBy: 'price', order },
          page,
        })
        expect(response.total).toBe(25)
        allIds.push(...response.products.map((product) => product.id))
      }

      const expectedIds =
        order === 'asc'
          ? Array.from({ length: 25 }, (_, index) => index + 1)
          : Array.from({ length: 25 }, (_, index) => 25 - index)
      expect(allIds).toEqual(expectedIds)
      expect(new Set(allIds).size).toBe(25)
    }
  })

  it('keeps equal-price ordering deterministic across page boundaries', async () => {
    const candidates = Array.from({ length: 25 }, (_, index) => ({
      ...mockProduct,
      id: index + 1,
      title: `Equal price phone ${index + 1}`,
      category: 'smartphones',
      price: 50,
    }))

    for (const order of ['asc', 'desc'] as const) {
      const allIds: number[] = []
      for (const page of [1, 2, 3]) {
        mockCompleteCandidates(candidates)
        const result = await getProductsForListing({
          q: 'phone',
          category: 'smartphones',
          sort: { sortBy: 'price', order },
          page,
        })
        allIds.push(...result.products.map((item) => item.id))
        expect(result.total).toBe(25)
        expect(result.skip).toBe((page - 1) * 12)
      }

      const expected = Array.from({ length: 25 }, (_, index) =>
        order === 'asc' ? index + 1 : 25 - index,
      )
      expect(allIds).toEqual(expected)
      expect(new Set(allIds).size).toBe(25)
    }
  })

  it('returns a correct empty result after category filtering', async () => {
    mockCompleteCandidates(makeCandidates())
    const result = await getProductsForListing({
      q: 'phone',
      category: 'watches',
      sort: { sortBy: 'price', order: 'desc' },
      page: 1,
    })

    expect(result).toEqual({ products: [], total: 0, skip: 0, limit: 12 })
  })

  it('fails instead of presenting a partial candidate set as complete', async () => {
    mockGet.mockResolvedValueOnce({
      data: { products: [mockProduct], total: 2, skip: 0, limit: 0 },
    })

    await expect(
      getProductsForListing({
        q: 'phone',
        category: 'smartphones',
        sort: { sortBy: 'price', order: 'asc' },
        page: 2,
      }),
    ).rejects.toMatchObject({
      kind: 'validation',
    })
  })

  it.each([
    {
      products: [mockProduct],
      total: 1,
      skip: 1,
      limit: 0,
    },
    {
      products: [mockProduct, mockProduct],
      total: 2,
      skip: 0,
      limit: 0,
    },
  ])('rejects candidate metadata that cannot prove a complete unique set', async (candidates) => {
    mockGet.mockResolvedValueOnce({ data: candidates })

    await expect(
      getProductsForListing({
        q: 'phone',
        category: 'smartphones',
        sort: null,
        page: 1,
      }),
    ).rejects.toMatchObject({ kind: 'validation' })
  })
})

describe('Product Service cancellation support', () => {
  it('forwards AbortSignal when getting products', async () => {
    const { signal } = new AbortController()

    await getProducts({}, signal)

    expect(mockGet).toHaveBeenCalledWith('/products', expect.objectContaining({ signal }))
  })

  it('forwards AbortSignal when getting product detail', async () => {
    const { signal } = new AbortController()

    mockGet.mockResolvedValue({
      data: mockProduct,
    })

    await getProductById(1, signal)

    expect(mockGet).toHaveBeenCalledWith('/products/1', { signal })
  })

  it('forwards AbortSignal when searching products', async () => {
    const { signal } = new AbortController()

    await searchProducts('phone', {}, signal)

    expect(mockGet).toHaveBeenCalledWith('/products/search', expect.objectContaining({ signal }))
  })

  it('forwards AbortSignal when filtering by category', async () => {
    const { signal } = new AbortController()

    await getProductsByCategory('smartphones', {}, signal)

    expect(mockGet).toHaveBeenCalledWith(
      '/products/category/smartphones',
      expect.objectContaining({ signal }),
    )
  })
})

describe('Product Service error propagation', () => {
  it('propagates HTTP 404 errors', async () => {
    const error = new ApiError('Product not found.', {
      kind: 'http',
      status: 404,
    })

    mockGet.mockRejectedValue(error)

    await expect(getProductById(999999)).rejects.toBe(error)
  })

  it('propagates network errors', async () => {
    const error = new ApiError('Network error.', {
      kind: 'network',
    })

    mockGet.mockRejectedValue(error)

    await expect(getProducts()).rejects.toBe(error)
  })

  it('preserves cancellation errors', async () => {
    const error = new CanceledError('Cancelled')

    mockGet.mockRejectedValue(error)

    await expect(searchProducts('phone')).rejects.toBe(error)
  })
})

describe('Product Service runtime validation', () => {
  it('rejects an invalid products response', async () => {
    mockGet.mockResolvedValue({
      data: {
        products: 'invalid',
        total: 1,
        skip: 0,
        limit: 12,
      },
    })

    await expect(getProducts()).rejects.toMatchObject({
      kind: 'validation',
    })
  })

  it('rejects an invalid product detail response', async () => {
    mockGet.mockResolvedValue({
      data: {
        ...mockProduct,
        price: 'invalid',
      },
    })

    await expect(getProductById(1)).rejects.toMatchObject({
      kind: 'validation',
    })
  })

  it('rejects a valid product returned for a different detail ID', async () => {
    mockGet.mockResolvedValue({ data: mockProduct })

    await expect(getProductById(2)).rejects.toMatchObject({ kind: 'validation' })
  })

  it('rejects an invalid product search response', async () => {
    mockGet.mockResolvedValue({
      data: {
        ...mockProductsResponse,
        total: -1,
      },
    })

    await expect(searchProducts('phone')).rejects.toMatchObject({
      kind: 'validation',
    })
  })

  it('rejects an invalid category products response', async () => {
    mockGet.mockResolvedValue({
      data: {
        ...mockProductsResponse,
        products: [
          {
            ...mockProduct,
            stock: null,
          },
        ],
      },
    })

    await expect(getProductsByCategory('smartphones')).rejects.toMatchObject({
      kind: 'validation',
    })
  })

  it('returns parsed product data without unknown fields', async () => {
    mockGet.mockResolvedValue({
      data: {
        ...mockProduct,
        extraField: 'Unexpected data',
      },
    })

    const result = await getProductById(1)

    expect(result).toEqual(mockProduct)
    expect(result).not.toHaveProperty('extraField')
  })
})
