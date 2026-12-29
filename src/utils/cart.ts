import { z } from 'zod'
import { productSchema } from '@/schemas/product.schema'
import { normalizeProductQuantity } from './product-detail'
import type { Coupon } from './pricing'

const snapshotSchema = productSchema.pick({
  id: true,
  title: true,
  price: true,
  thumbnail: true,
  stock: true,
})
export type CartProduct = z.infer<typeof snapshotSchema>
export const cartItemSchema = snapshotSchema.omit({ id: true }).extend({
  productId: productSchema.shape.id,
  quantity: z.int().positive(),
})
export type CartItem = z.infer<typeof cartItemSchema>
export interface CartState {
  items: CartItem[]
  known?: ReadonlyMap<number, CartProduct>
  message: string
  coupon: Coupon
}
export type CartAction =
  | { type: 'coupon'; coupon: Coupon }
  | { type: 'add'; product: CartProduct; quantity: number }
  | { type: 'update'; productId: number; quantity: number }
  | { type: 'adjust'; productId: number; delta: 1 | -1 }
  | { type: 'remove'; productId: number }
  | { type: 'reconcile'; products: CartProduct[]; known?: ReadonlyMap<number, CartProduct> }
  | { type: 'dismiss' }

// Match formatPrice's decimal rounding before multiplying units.
const unitPrice = new Intl.NumberFormat('en-US', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
export function unitCents(price: number) {
  return Number(unitPrice.format(price).replace('.', ''))
}

export function lineCents(item: CartItem) {
  return unitCents(item.price) * item.quantity
}

export function cartAmounts(items: CartItem[]) {
  return {
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotalCents: items.reduce((sum, item) => sum + lineCents(item), 0),
  }
}

export function cartTotals(items: CartItem[]) {
  const { totalQuantity, subtotalCents } = cartAmounts(items)
  return { uniqueProducts: items.length, totalQuantity, subtotal: subtotalCents / 100 }
}

function reconcile(state: CartState, products: CartProduct[]): CartState {
  const messages: string[] = []
  const items = state.items.map((item) => {
    const result = snapshotSchema.safeParse(products.find((p) => p.id === item.productId))
    if (!result.success) return item
    const { stock, price, title, thumbnail } = result.data
    if (
      stock === item.stock &&
      price === item.price &&
      title === item.title &&
      thumbnail === item.thumbnail
    )
      return item
    const quantity = stock === 0 ? item.quantity : normalizeProductQuantity(item.quantity, stock)
    if (stock === 0 && item.stock > 0) messages.push(`${title} is now unavailable.`)
    else if (quantity !== item.quantity)
      messages.push(`${title} quantity reduced to ${quantity} to match stock.`)
    else if (stock > 0 && item.stock === 0) messages.push(`${title} is back in stock.`)
    return { productId: item.productId, stock, price, title, thumbnail, quantity }
  })
  if (items.every((item, index) => item === state.items[index])) return state
  return { ...state, items, message: messages.join(' ') || state.message }
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  if (action.type === 'dismiss') return { ...state, message: '' }
  if (action.type === 'reconcile') {
    const next = reconcile(state, action.products)
    return action.known ? { ...next, known: action.known } : next
  }
  const reject = (message: string) => ({ ...state, message })
  const { items } = state
  if (action.type === 'coupon') {
    if (!items.length) return state
    return {
      ...state,
      coupon: action.coupon,
      message: action.coupon ? `${action.coupon} applied.` : 'Discount removed.',
    }
  }
  if (action.type === 'add') {
    const parsed = snapshotSchema.safeParse(state.known?.get(action.product?.id) ?? action.product)
    if (!parsed.success || !Number.isSafeInteger(action.quantity) || action.quantity < 1)
      return reject('Cannot add this product or quantity.')
    const { id, ...snapshot } = parsed.data
    const current = items.find((item) => item.productId === id)
    const quantity = (current?.quantity ?? 0) + action.quantity
    if (quantity > snapshot.stock || (current && quantity > current.stock))
      return reject('Not enough stock to add that quantity.')
    const next = current ? { ...current, quantity } : { productId: id, ...snapshot, quantity }
    return {
      ...state,
      items: current ? items.map((item) => (item === current ? next : item)) : [...items, next],
      message: `Added ${action.quantity} × ${next.title} to your cart. ${quantity} in cart.`,
    }
  }
  const current = items.find((item) => item.productId === action.productId)
  if (!current) return reject('This product is no longer in your cart.')
  if (action.type === 'remove')
    return {
      ...state,
      items: items.filter((item) => item !== current),
      coupon: items.length === 1 ? null : state.coupon,
      message: `Removed ${current.title} from your cart.`,
    }
  const quantity = action.type === 'adjust' ? current.quantity + action.delta : action.quantity
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > current.stock)
    return reject('Quantity must be within available stock.')
  return {
    ...state,
    items: items.map((item) => (item === current ? { ...item, quantity } : item)),
    message: `${current.title} quantity updated to ${quantity}.`,
  }
}
