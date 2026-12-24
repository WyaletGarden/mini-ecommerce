import { useQuery } from '@tanstack/react-query'

import { productKeys } from '@/constants/query-keys'
import { getProductsByCategory } from '@/services/product.service'

import type { ProductCollectionParams } from '@/utils/product-query-params'

export function useProductsByCategory(slug: string, params: ProductCollectionParams = {}) {
  const normalizedSlug = slug.trim()

  return useQuery({
    queryKey: productKeys.byCategory(normalizedSlug, params),
    queryFn: ({ signal }) => getProductsByCategory(normalizedSlug, params, signal),
    enabled: normalizedSlug.length > 0,
  })
}
