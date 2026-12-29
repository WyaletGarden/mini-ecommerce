import { useQuery } from '@tanstack/react-query'
import { useContext } from 'react'
import { CartContext } from './useCart'

import { productKeys } from '@/constants/query-keys'
import { getProductsForListing } from '@/services/product.service'

import type { ProductListingState } from '@/utils/product-listing-state'

export function useProductListing(state: ProductListingState) {
  const collect = useContext(CartContext)?.collectCandidates
  return useQuery({
    queryKey: productKeys.listing(state),
    queryFn: ({ signal, queryKey }) =>
      state.q && state.category && collect
        ? getProductsForListing(state, signal, collect(queryKey))
        : getProductsForListing(state, signal),
  })
}
