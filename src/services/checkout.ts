import type { QueryClient } from '@tanstack/react-query'
import { productKeys } from '@/constants/query-keys'
import { isNotFoundError } from '@/services/api/api-error'
import { getProductById } from '@/services/product.service'
import type { CartItem, CartProduct } from '@/utils/cart'

// Keep pending checks separate from detail queries. Only apply a batch to the
// cart after the caller checks that it still belongs to the current checkout.
export const checkoutKey = ['checkout'] as const

export async function checkProducts(client: QueryClient, items: CartItem[]) {
  const results = await Promise.allSettled(
    items.map(({ productId }) =>
      client.fetchQuery({
        queryKey: [...checkoutKey, ...productKeys.detail(productId)],
        queryFn: async ({ signal }) => {
          const product = await getProductById(productId, signal, true)
          if (product.id !== productId) throw new Error('Unexpected product ID.')
          return product
        },
        staleTime: 0,
        gcTime: 0,
        retry: false,
        networkMode: 'always',
      }),
    ),
  )

  const products: CartProduct[] = []
  const errors: string[] = []
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      products.push(result.value)
    } else {
      const title = items[index]!.title
      errors.push(
        isNotFoundError(result.reason)
          ? `${title} is no longer available. Remove it from your cart or retry.`
          : `Could not verify ${title}. Please try again.`,
      )
    }
  })
  return { products, error: errors.join(' ') }
}
