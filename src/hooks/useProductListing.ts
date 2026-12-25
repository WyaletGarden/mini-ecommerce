import { useQuery } from '@tanstack/react-query'

import { productKeys } from '@/constants/query-keys'
import { getProductsForListing } from '@/services/product.service'

import type { ProductListingState } from '@/utils/product-listing-state'

export function useProductListing(state: ProductListingState) {
  return useQuery({
    queryKey: productKeys.listing(state),
    queryFn: ({ signal }) => getProductsForListing(state, signal),
  })
}
