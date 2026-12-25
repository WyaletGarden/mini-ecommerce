import { normalizeProductCollectionParams } from '@/utils/product-query-params'

import type { ProductCollectionParams } from '@/utils/product-query-params'
import type { ProductListingState } from '@/utils/product-listing-state'

export const productKeys = {
  all: ['products'] as const,

  lists: () => [...productKeys.all, 'list'] as const,

  list: (params: ProductCollectionParams = {}) =>
    [...productKeys.lists(), normalizeProductCollectionParams(params)] as const,

  details: () => [...productKeys.all, 'detail'] as const,

  detail: (id: number) => [...productKeys.details(), id] as const,

  searches: () => [...productKeys.all, 'search'] as const,

  search: (keyword: string, params: ProductCollectionParams = {}) =>
    [...productKeys.searches(), keyword.trim(), normalizeProductCollectionParams(params)] as const,

  byCategories: () => [...productKeys.all, 'category'] as const,

  byCategory: (slug: string, params: ProductCollectionParams = {}) =>
    [...productKeys.byCategories(), slug.trim(), normalizeProductCollectionParams(params)] as const,

  listing: (state: ProductListingState) => [...productKeys.all, 'listing', state] as const,
}

export const categoryKeys = {
  all: ['categories'] as const,

  list: () => [...categoryKeys.all, 'list'] as const,
}
