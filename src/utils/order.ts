import { orderSchema, type OrderSummaryData } from '@/schemas/order.schema'
import { cartAmounts, cartItemSchema, lineCents, unitCents, type CartItem } from './cart'

export function isOrderable(items: CartItem[]) {
  if (!items.length || new Set(items.map((item) => item.productId)).size !== items.length)
    return false
  if (items.some((item) => !cartItemSchema.safeParse(item).success || item.quantity > item.stock))
    return false
  const { totalQuantity, subtotalCents } = cartAmounts(items)
  return Number.isSafeInteger(totalQuantity) && Number.isSafeInteger(subtotalCents)
}

export function orderSummary(items: CartItem[]): OrderSummaryData {
  return {
    ...cartAmounts(items),
    items: items.map((item) => ({
      productId: item.productId,
      title: item.title,
      thumbnail: item.thumbnail,
      quantity: item.quantity,
      unitCents: unitCents(item.price),
      lineCents: lineCents(item),
    })),
  }
}

export function createOrder(items: CartItem[]) {
  if (!isOrderable(items)) throw new Error('Cart is not ready for checkout.')
  return orderSchema.parse({
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    status: 'confirmed',
    currency: 'USD',
    ...orderSummary(items),
  })
}
