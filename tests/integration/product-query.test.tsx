import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import { cleanup, renderHook, waitFor } from '@testing-library/react'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { ReactNode } from 'react'

import { productKeys } from '@/constants/query-keys'

import { useProducts } from '@/hooks/useProducts'
import { useProduct } from '@/hooks/useProduct'
import { useSearchProducts } from '@/hooks/useSearchProducts'
import { useProductsByCategory } from '@/hooks/useProductsByCategory'
import { useCategories } from '@/hooks/useCategories'

import {
  getProducts,
  getProductById,
  searchProducts,
  getProductsByCategory,
} from '@/services/product.service'

import { getCategories } from '@/services/category.service'

import type { Product, ProductsResponse } from '@/types/product.types'

import type { Category } from '@/types/category.types'

vi.mock('@/services/product.service', () => ({
  getProducts: vi.fn(),
  getProductById: vi.fn(),
  searchProducts: vi.fn(),
  getProductsByCategory: vi.fn(),
}))

vi.mock('@/services/category.service', () => ({
  getCategories: vi.fn(),
}))

const mockProduct: Product = {
  id: 1,
  title: 'Test Smartphone',
  description: 'A smartphone for testing',
  category: 'smartphones',
  price: 499.99,
  rating: 4.5,
  stock: 20,
  thumbnail: 'https://example.com/product.jpg',
  images: ['https://example.com/product.jpg'],
}

const mockProductsResponse: ProductsResponse = {
  products: [mockProduct],
  total: 1,
  skip: 0,
  limit: 12,
}

const mockCategories: Category[] = [
  {
    slug: 'smartphones',
    name: 'Smartphones',
    url: 'https://dummyjson.com/products/category/smartphones',
  },
]

let queryClient: QueryClient

function QueryWrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

beforeEach(() => {
  vi.resetAllMocks()

  queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 60_000,
        gcTime: Infinity,
      },
    },
  })

  vi.mocked(getProducts).mockResolvedValue(mockProductsResponse)

  vi.mocked(getProductById).mockResolvedValue(mockProduct)

  vi.mocked(searchProducts).mockResolvedValue(mockProductsResponse)

  vi.mocked(getProductsByCategory).mockResolvedValue(mockProductsResponse)

  vi.mocked(getCategories).mockResolvedValue(mockCategories)
})

afterEach(() => {
  cleanup()
  queryClient.clear()
})

describe('useProducts', () => {
  it('fetches products successfully', async () => {
    const { result } = renderHook(() => useProducts(), { wrapper: QueryWrapper })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(mockProductsResponse)
  })

  it('forwards pagination and sorting parameters', async () => {
    const params = {
      limit: 12,
      skip: 12,
      sortBy: 'price' as const,
      order: 'desc' as const,
    }

    const { result } = renderHook(() => useProducts(params), { wrapper: QueryWrapper })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(getProducts).toHaveBeenCalledWith(params, expect.any(AbortSignal))
  })

  it('exposes the initial loading state', async () => {
    let resolveRequest!: (value: ProductsResponse) => void

    vi.mocked(getProducts).mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve
      }),
    )

    const { result } = renderHook(() => useProducts(), { wrapper: QueryWrapper })

    expect(result.current.isPending).toBe(true)
    expect(result.current.isLoading).toBe(true)

    resolveRequest(mockProductsResponse)

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })
  })

  it('exposes API errors', async () => {
    const error = new Error('Request failed')

    vi.mocked(getProducts).mockRejectedValue(error)

    const { result } = renderHook(() => useProducts(), { wrapper: QueryWrapper })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error).toBe(error)
  })

  it('supports successful empty responses', async () => {
    const emptyResponse: ProductsResponse = {
      products: [],
      total: 0,
      skip: 0,
      limit: 12,
    }

    vi.mocked(getProducts).mockResolvedValue(emptyResponse)

    const { result } = renderHook(() => useProducts(), { wrapper: QueryWrapper })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data?.products).toHaveLength(0)

    expect(result.current.isError).toBe(false)
  })

  it('reuses fresh cached data for equivalent keys', async () => {
    queryClient.setQueryData(productKeys.list(), mockProductsResponse)

    const { result } = renderHook(
      () =>
        useProducts({
          limit: 12,
          skip: 0,
        }),
      { wrapper: QueryWrapper },
    )

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(mockProductsResponse)

    expect(getProducts).not.toHaveBeenCalled()
  })

  it('fetches a new query when pagination changes', async () => {
    const { result, rerender } = renderHook(({ skip }) => useProducts({ limit: 12, skip }), {
      wrapper: QueryWrapper,
      initialProps: { skip: 0 },
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    rerender({ skip: 12 })

    await waitFor(() => {
      expect(getProducts).toHaveBeenCalledTimes(2)
      expect(result.current.isSuccess).toBe(true)
    })

    expect(getProducts).toHaveBeenLastCalledWith({ limit: 12, skip: 12 }, expect.any(AbortSignal))
  })
})

describe('useProduct', () => {
  it('fetches a product by its ID', async () => {
    const { result } = renderHook(() => useProduct(1), { wrapper: QueryWrapper })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(mockProduct)

    expect(getProductById).toHaveBeenCalledWith(1, expect.any(AbortSignal))
  })

  it.each([0, -1, 1.5, NaN])('does not automatically fetch invalid ID %s', (id) => {
    const { result } = renderHook(() => useProduct(id), { wrapper: QueryWrapper })

    expect(result.current.fetchStatus).toBe('idle')

    expect(result.current.isLoading).toBe(false)

    expect(getProductById).not.toHaveBeenCalled()
  })
})

describe('useSearchProducts', () => {
  it('fetches products using a normalized keyword', async () => {
    const params = {
      limit: 12,
      skip: 0,
    }

    const { result } = renderHook(() => useSearchProducts(' phone ', params), {
      wrapper: QueryWrapper,
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(mockProductsResponse)

    expect(searchProducts).toHaveBeenCalledWith('phone', params, expect.any(AbortSignal))
  })

  it('does not automatically fetch an empty keyword', () => {
    const { result } = renderHook(() => useSearchProducts('   '), { wrapper: QueryWrapper })

    expect(result.current.fetchStatus).toBe('idle')

    expect(searchProducts).not.toHaveBeenCalled()
  })
})

describe('useProductsByCategory', () => {
  it('fetches products using a normalized category slug', async () => {
    const params = {
      limit: 12,
      skip: 0,
    }

    const { result } = renderHook(() => useProductsByCategory(' smartphones ', params), {
      wrapper: QueryWrapper,
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(mockProductsResponse)

    expect(getProductsByCategory).toHaveBeenCalledWith(
      'smartphones',
      params,
      expect.any(AbortSignal),
    )
  })

  it('does not automatically fetch an empty category slug', () => {
    const { result } = renderHook(() => useProductsByCategory('   '), { wrapper: QueryWrapper })

    expect(result.current.fetchStatus).toBe('idle')

    expect(getProductsByCategory).not.toHaveBeenCalled()
  })
})

describe('useCategories', () => {
  it('fetches the category listing successfully', async () => {
    const { result } = renderHook(() => useCategories(), { wrapper: QueryWrapper })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(mockCategories)

    expect(getCategories).toHaveBeenCalledWith(expect.any(AbortSignal))
  })
})

describe('Query cancellation', () => {
  it('aborts an in-flight request when the last observer unmounts', async () => {
    let requestSignal: AbortSignal | undefined

    vi.mocked(getProducts).mockImplementation((_params, signal) => {
      requestSignal = signal

      return new Promise<ProductsResponse>((_resolve, reject) => {
        signal?.addEventListener(
          'abort',
          () => {
            reject(new Error('Request aborted'))
          },
          { once: true },
        )
      })
    })

    const { unmount } = renderHook(() => useProducts(), { wrapper: QueryWrapper })

    await waitFor(() => {
      expect(requestSignal).toBeDefined()
    })

    expect(requestSignal?.aborted).toBe(false)

    unmount()

    await waitFor(() => {
      expect(requestSignal?.aborted).toBe(true)
    })
  })
})
