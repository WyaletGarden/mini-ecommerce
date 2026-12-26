import { z } from 'zod'
import { cartItemSchema, type CartItem } from '@/utils/cart'

export const cartKey = 'mini-ecommerce-cart'
const envelope = z.object({ version: z.literal(1), items: z.array(z.unknown()) })
export type Persistence = 'ready' | 'recovered' | 'unavailable'

export function readCart(): { items: CartItem[]; persistence: Persistence } {
  let raw
  try {
    raw = window.localStorage.getItem(cartKey)
  } catch {
    return { items: [], persistence: 'unavailable' }
  }
  if (raw === null) return { items: [], persistence: 'ready' }
  try {
    const data = envelope.parse(JSON.parse(raw))
    const byId = new Map<number, CartItem>()
    let persistence: Persistence = 'ready'
    for (const value of data.items) {
      const parsed = cartItemSchema.safeParse(value)
      if (!parsed.success) {
        persistence = 'recovered'
        continue
      }
      const item = parsed.data
      const previous = byId.get(item.productId)
      const quantity = (previous?.quantity ?? 0) + item.quantity
      if (previous || (item.stock > 0 && quantity > item.stock)) persistence = 'recovered'
      byId.set(item.productId, {
        ...item,
        quantity: Math.min(quantity, item.stock || Number.MAX_SAFE_INTEGER),
      })
    }
    return { items: [...byId.values()], persistence }
  } catch {
    return { items: [], persistence: 'recovered' }
  }
}

export function writeCart(items: CartItem[]): Persistence {
  try {
    window.localStorage.setItem(cartKey, JSON.stringify({ version: 1, items }))
    return 'ready'
  } catch {
    return 'unavailable'
  }
}
