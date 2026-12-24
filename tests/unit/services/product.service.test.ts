import { CanceledError } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ApiError } from '@/services/api/api-error'
import { apiClient } from '@/services/api/axios-instance'

import {
  getProductById,
  getProducts,
  getProductsByCategory,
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
