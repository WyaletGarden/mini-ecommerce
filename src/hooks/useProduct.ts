import { useQuery } from '@tanstack/react-query'

import { productKeys } from '@/constants/query-keys'
import { getProductById } from '@/services/product.service'

export function useProduct(id: number) {
  const isValidId = Number.isSafeInteger(id) && id > 0

  return useQuery({
    queryKey: productKeys.detail(isValidId ? id : 0),
    queryFn: ({ signal }) => getProductById(id, signal),
    enabled: isValidId,
  })
}
