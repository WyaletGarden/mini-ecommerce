import { useQuery } from '@tanstack/react-query'

import { productKeys } from '@/constants/query-keys'
import { searchProducts } from '@/services/product.service'

import type { ProductCollectionParams } from '@/utils/product-query-params'

export function useSearchProducts(keyword: string, params: ProductCollectionParams = {}) {
  const normalizedKeyword = keyword.trim()

  return useQuery({
    queryKey: productKeys.search(normalizedKeyword, params),
    queryFn: ({ signal }) => searchProducts(normalizedKeyword, params, signal),
    enabled: normalizedKeyword.length > 0,
  })
}
