import type { ProductQueryParams } from '@/types/product.types'

export type ProductCollectionParams = Pick<
  ProductQueryParams,
  'limit' | 'skip' | 'sortBy' | 'order'
>

export const DEFAULT_PRODUCT_LIMIT = 12
export const DEFAULT_PRODUCT_SKIP = 0

export function normalizeProductCollectionParams(params: ProductCollectionParams = {}) {
  return {
    limit: params.limit ?? DEFAULT_PRODUCT_LIMIT,
    skip: params.skip ?? DEFAULT_PRODUCT_SKIP,
    ...(params.sortBy
      ? {
          sortBy: params.sortBy,
          order: params.order ?? 'asc',
        }
      : {}),
  }
}
