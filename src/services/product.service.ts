import { productSchema, productsResponseSchema } from '@/schemas/product.schema'

import { ApiError } from '@/services/api/api-error'
import { apiClient } from '@/services/api/axios-instance'
import { validateResponse } from '@/services/api/response-validation'

import type { Product, ProductsResponse } from '@/types/product.types'

import { normalizeProductCollectionParams } from '@/utils/product-query-params'

import type { ProductCollectionParams } from '@/utils/product-query-params'

function validateProductId(id: number): void {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new ApiError('Invalid product ID.', {
      kind: 'validation',
    })
  }
}

function validatePagination(params: ProductCollectionParams): void {
  if (params.limit !== undefined && (!Number.isSafeInteger(params.limit) || params.limit < 0)) {
    throw new ApiError('Invalid pagination limit.', {
      kind: 'validation',
    })
  }

  if (params.skip !== undefined && (!Number.isSafeInteger(params.skip) || params.skip < 0)) {
    throw new ApiError('Invalid pagination skip.', {
      kind: 'validation',
    })
  }
}

export async function getProducts(
  params: ProductCollectionParams = {},
  signal?: AbortSignal,
): Promise<ProductsResponse> {
  validatePagination(params)

  const { data } = await apiClient.get<unknown>('/products', {
    params: normalizeProductCollectionParams(params),
    signal,
  })

  return validateResponse(productsResponseSchema, data, 'products')
}

export async function getProductById(id: number, signal?: AbortSignal): Promise<Product> {
  validateProductId(id)

  const { data } = await apiClient.get<unknown>(`/products/${id}`, { signal })

  return validateResponse(productSchema, data, 'product')
}

export async function searchProducts(
  keyword: string,
  params: ProductCollectionParams = {},
  signal?: AbortSignal,
): Promise<ProductsResponse> {
  const normalizedKeyword = keyword.trim()

  if (!normalizedKeyword) {
    throw new ApiError('Search keyword is required.', {
      kind: 'validation',
    })
  }

  validatePagination(params)

  const { data } = await apiClient.get<unknown>('/products/search', {
    params: {
      ...normalizeProductCollectionParams(params),
      q: normalizedKeyword,
    },
    signal,
  })

  return validateResponse(productsResponseSchema, data, 'product search')
}

export async function getProductsByCategory(
  slug: string,
  params: ProductCollectionParams = {},
  signal?: AbortSignal,
): Promise<ProductsResponse> {
  const normalizedSlug = slug.trim()

  if (!normalizedSlug) {
    throw new ApiError('Category slug is required.', {
      kind: 'validation',
    })
  }

  validatePagination(params)

  const { data } = await apiClient.get<unknown>(
    `/products/category/${encodeURIComponent(normalizedSlug)}`,
    {
      params: normalizeProductCollectionParams(params),
      signal,
    },
  )

  return validateResponse(productsResponseSchema, data, 'category products')
}
