import { useQuery } from '@tanstack/react-query'

import { productKeys } from '@/constants/query-keys'
import { getProducts } from '@/services/product.service'

import type { ProductCollectionParams } from '@/utils/product-query-params'

export function useProducts(params: ProductCollectionParams = {}) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: ({ signal }) => getProducts(params, signal),
  })
}
