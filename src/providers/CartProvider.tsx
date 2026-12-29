import {
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { QueryClientContext } from '@tanstack/react-query'
import { createProductObservations } from '@/services/product-observations'
import { CartContext } from '@/hooks/useCart'
import { readCart, writeCart } from '@/services/cart-storage'
import { cartReducer, cartTotals } from '@/utils/cart'

export default function CartProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(readCart)
  const [persistence, setPersistence] = useState(initial.persistence)
  const [state, dispatch] = useReducer(cartReducer, {
    items: initial.items,
    message: '',
    coupon: null,
  })
  const saved = useRef(initial.items)
  const client = useContext(QueryClientContext)
  const observations = useMemo(() => createProductObservations(client, dispatch), [client])
  useLayoutEffect(() => observations.subscribe(), [observations])

  useEffect(() => {
    if (persistence !== 'ready' || saved.current === state.items) return
    saved.current = state.items
    const result = writeCart(state.items)
    if (result !== 'ready') queueMicrotask(() => setPersistence(result))
  }, [state.items, persistence])

  useEffect(() => {
    if (!state.message) return
    const timer = setTimeout(() => dispatch({ type: 'dismiss' }), 5000)
    return () => clearTimeout(timer)
  }, [state.message])

  function saveRecoveredCart() {
    if (persistence !== 'recovered') return
    saved.current = state.items
    setPersistence(writeCart(state.items))
  }

  return (
    <CartContext.Provider
      value={{
        ...state,
        ...cartTotals(state.items),
        dispatch,
        persistence,
        saveRecoveredCart,
        beginCheckoutCheck: observations.beginCheckoutCheck,
        collectCandidates: observations.collectCandidates,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
