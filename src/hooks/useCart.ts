import { createContext, useContext, type Dispatch } from 'react'
import type { CartAction, CartState, cartTotals } from '@/utils/cart'
import type { createProductObservations } from '@/services/product-observations'
import type { Persistence } from '@/services/cart-storage'

type CartValue = CartState &
  Pick<ReturnType<typeof createProductObservations>, 'beginCheckoutCheck' | 'collectCandidates'> &
  ReturnType<typeof cartTotals> & {
    dispatch: Dispatch<CartAction>
    persistence: Persistence
    saveRecoveredCart: () => void
  }
export const CartContext = createContext<CartValue | null>(null)
export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('useCart requires CartProvider')
  return cart
}
