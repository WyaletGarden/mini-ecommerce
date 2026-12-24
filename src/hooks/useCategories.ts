import { useQuery } from '@tanstack/react-query'

import { categoryKeys } from '@/constants/query-keys'
import { getCategories } from '@/services/category.service'

export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.list(),
    queryFn: ({ signal }) => getCategories(signal),
    staleTime: 5 * 60_000,
  })
}
