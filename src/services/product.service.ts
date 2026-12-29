import { productSchema, productsResponseSchema } from '@/schemas/product.schema'

import { ApiError } from '@/services/api/api-error'
import { apiClient } from '@/services/api/axios-instance'
import { validateResponse } from '@/services/api/response-validation'

import type { Product, ProductsResponse } from '@/types/product.types'

import type { ProductListingState } from '@/utils/product-listing-state'
import { listingOffset, PRODUCT_PAGE_SIZE } from '@/utils/product-listing-state'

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

export async function getProductById(
  id: number,
  signal?: AbortSignal,
  fresh = false,
): Promise<Product> {
  validateProductId(id)

  const { data } = await apiClient.get<unknown>(`/products/${id}`, {
    signal,
    // A checkout check must also bypass the browser's cached GET response.
    ...(fresh && { params: { _: Date.now() } }),
  })

  const product = validateResponse(productSchema, data, 'product')
  if (product.id !== id) {
    throw new ApiError('Unexpected product ID.', { kind: 'validation' })
  }
  return product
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

/**
 * Fetches the listing response. DummyJSON exposes search and category as
 * separate endpoints, so the combined case retrieves the complete search
 * candidate set, applies category and price ordering, then paginates once.
 */
export async function getProductsForListing(
  state: ProductListingState,
  signal?: AbortSignal,
  onCandidates?: (products: Product[]) => void,
): Promise<ProductsResponse> {
  const sort = state.sort ?? undefined
  const pageParams = {
    limit: PRODUCT_PAGE_SIZE,
    skip: listingOffset(state.page),
    ...(sort ?? {}),
  }

  if (state.q && state.category) {
    const candidates = await searchProducts(state.q, { limit: 0, skip: 0 }, signal)
    const candidateIds = candidates.products.map((product) => product.id)
    if (
      candidates.skip !== 0 ||
      candidates.products.length !== candidates.total ||
      new Set(candidateIds).size !== candidateIds.length
    ) {
      throw new ApiError('The complete search result could not be loaded.', {
        kind: 'validation',
      })
    }

    // The response can also refresh stock for products outside this page.
    if (!signal?.aborted) onCandidates?.(candidates.products)
    const matching = candidates.products.filter((product) => product.category === state.category)
    if (sort) {
      matching.sort((first, second) => {
        const comparison = first.price - second.price || first.id - second.id
        return sort.order === 'asc' ? comparison : -comparison
      })
    }
    const skip = listingOffset(state.page)
    return {
      products: matching.slice(skip, skip + PRODUCT_PAGE_SIZE),
      total: matching.length,
      skip,
      limit: PRODUCT_PAGE_SIZE,
    }
  }

  if (state.q) return searchProducts(state.q, pageParams, signal)
  if (state.category) return getProductsByCategory(state.category, pageParams, signal)
  return getProducts(pageParams, signal)
}
