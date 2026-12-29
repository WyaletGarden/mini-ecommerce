import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { productKeys } from '@/constants/query-keys'
import { useCart } from './useCart'
import { checkProducts, checkoutKey } from '@/services/checkout'
import type { CartItem } from '@/utils/cart'
import { createOrder, isOrderable } from '@/utils/order'

type CheckoutState =
  | { step: 'checking' }
  | { step: 'blocked'; message: string }
  | { step: 'shipping' | 'review' | 'confirming'; verified: CartItem[]; message?: string }

const changed = {
  step: 'blocked',
  message: 'Your cart changed. Check prices and availability again before reviewing your order.',
} as const

function changes(before: CartItem[], after: CartItem[]) {
  if (before.length !== after.length) return changed.message
  const notices: string[] = []
  for (const [index, item] of after.entries()) {
    const previous = before[index]
    if (previous?.productId !== item.productId) return changed.message
    if (previous.quantity !== item.quantity)
      notices.push(`${item.title} quantity reduced to ${item.quantity} to match stock.`)
    if (previous.price !== item.price) notices.push(`The price of ${item.title} changed.`)
    if (previous.title !== item.title || previous.thumbnail !== item.thumbnail)
      notices.push(`Product details changed for ${item.title}.`)
  }
  return notices.join(' ')
}

export function useCheckout() {
  const { items, dispatch, coupon, beginCheckoutCheck } = useCart()
  const client = useQueryClient()
  const navigate = useNavigate()
  const latest = useRef<CartItem[] | null>(null)
  const locked = useRef(false)
  const [state, setState] = useState<CheckoutState>({ step: 'checking' })

  // The reducer preserves the array on no-ops. Keep its identity, not a second editable cart.
  useLayoutEffect(() => {
    latest.current = items
    return () => {
      latest.current = null
    }
  }, [items])

  const check = useCallback(
    async (reviewed?: CartItem[]) => {
      const start = latest.current
      if (locked.current || !start) return
      if (reviewed && (reviewed !== start || !isOrderable(start))) {
        setState(changed)
        return
      }
      locked.current = true
      setState(reviewed ? { step: 'confirming', verified: reviewed } : { step: 'checking' })
      try {
        const commitProducts = beginCheckoutCheck()
        const { products, error } = await checkProducts(client, start)
        if (!latest.current) return
        if (latest.current !== start) {
          setState(changed)
          return
        }

        // Read the committed reducer result (including stock clamps) before deciding
        // whether the user's explicit confirmation still applies.
        flushSync(() => commitProducts(products))
        const current = latest.current
        if (!current) return
        for (const { id } of products) {
          void client.invalidateQueries({ queryKey: productKeys.detail(id), refetchType: 'none' })
        }
        const notice = changes(start, current)
        const unavailable = current.filter((item) => item.stock === 0).map((item) => item.title)
        if (error || !isOrderable(current)) {
          const issue = unavailable.length
            ? `Out of stock: ${unavailable.join(', ')}. Return to your cart to remove unavailable items or retry.`
            : ''
          setState({
            step: 'blocked',
            message:
              [notice, error, issue].filter(Boolean).join(' ') || 'Check the items in your cart.',
          })
          return
        }

        if (!reviewed || notice) {
          setState({
            step: 'shipping',
            verified: current,
            message: notice && notice + ' Please review the updated order.',
          })
          return
        }

        const order = createOrder(current, coupon)
        for (const { productId } of order.items) dispatch({ type: 'remove', productId })
        dispatch({ type: 'dismiss' })
        void navigate('/order-confirmation/' + order.id, { replace: true, state: order })
      } catch {
        if (latest.current)
          setState({
            step: 'blocked',
            message: 'Unable to confirm this order. Please check your cart and try again.',
          })
      } finally {
        locked.current = false
      }
    },
    [beginCheckoutCheck, client, dispatch, navigate, coupon],
  )

  useEffect(() => {
    // Skip the discarded Strict Mode mount before starting any requests.
    let active = true
    queueMicrotask(() => {
      if (!active || !latest.current) return
      if (isOrderable(latest.current)) void check()
      else
        setState({
          step: 'blocked',
          message: 'Resolve unavailable or invalid items before checkout.',
        })
    })
    return () => {
      active = false
      void client.cancelQueries({ queryKey: checkoutKey })
    }
  }, [check, client])

  const current = 'verified' in state && state.verified !== items ? changed : state
  return {
    state: current,
    retry: () => void check(),
    review: () => {
      if (current.step === 'shipping' && latest.current === current.verified)
        setState({ step: 'review', verified: current.verified })
    },
    edit: () => {
      if (current.step === 'review') setState({ step: 'shipping', verified: current.verified })
    },
    confirm: () => {
      if (current.step === 'review') void check(current.verified)
    },
  }
}
