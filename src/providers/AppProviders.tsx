import { useEffect, type ReactNode } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { productKeys } from '@/constants/query-keys'
import { useCart } from '@/hooks/useCart'
import { productSchema, productsResponseSchema } from '@/schemas/product.schema'
import QueryProvider from './QueryProvider'
import CartProvider from './CartProvider'

// Observe successful requests only. Revisiting a cached page must not undo newer stock.
function CartProductUpdates() {
  const client = useQueryClient()
  const { dispatch } = useCart()
  useEffect(
    () =>
      client.getQueryCache().subscribe((event) => {
        if (event.type !== 'updated' || event.action.type !== 'success') return
        const [root, kind, id] = event.query.queryKey
        if (root !== productKeys.all[0]) return
        if (kind === 'detail') {
          const result = productSchema.safeParse(event.action.data)
          if (result.success && result.data.id === id)
            dispatch({ type: 'reconcile', products: [result.data] })
        } else {
          const result = productsResponseSchema.safeParse(event.action.data)
          if (result.success) dispatch({ type: 'reconcile', products: result.data.products })
        }
      }),
    [client, dispatch],
  )
  return null
}

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <BrowserRouter>
      <QueryProvider>
        <CartProvider>
          <CartProductUpdates />
          {children}
        </CartProvider>
      </QueryProvider>
    </BrowserRouter>
  )
}
