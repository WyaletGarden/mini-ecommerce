import { describe, it, expect, vi, afterEach } from 'vitest'
import { cartTotals, lineCents, cartReducer, type CartState } from '@/utils/cart'
import { cartKey, readCart, writeCart } from '@/services/cart-storage'

const product = {
  id: 1,
  title: 'Book',
  price: 0.1,
  stock: 4,
  thumbnail: 'https://example.org/book',
}
const empty: CartState = { items: [], message: '', coupon: null }
const add = { type: 'add', product, quantity: 2 } as const
const start = cartReducer(empty, add)
const item = start.items[0]!
describe('cart', () => {
  it('merges consecutive adds immutably and rejects overflow in full', () => {
    const next = cartReducer(start, add)
    expect(next.items).toEqual([{ ...item, quantity: 4 }])
    expect(item.quantity).toBe(2)
    expect(empty.items).toEqual([])
    const rejected = cartReducer(next, add)
    expect(rejected.items).toBe(next.items)
    expect(rejected.message).toMatch(/not enough/i)
  })
  it.each([NaN, Infinity, -1, 0, 1.2, Number.MAX_SAFE_INTEGER + 1, 5])(
    'rejects quantity %s for add and update',
    (quantity) => {
      expect(cartReducer(empty, { ...add, quantity }).items).toEqual([])
      expect(cartReducer(start, { type: 'update', productId: 1, quantity }).items).toBe(start.items)
    },
  )
  it.each([
    { id: 0 },
    { stock: 0 },
    { stock: -1 },
    { price: Infinity },
    { price: -1 },
    { title: ' ' },
    { thumbnail: 'bad' },
  ])('rejects invalid or unavailable products %o', (fields) => {
    expect(cartReducer(empty, { ...add, product: { ...product, ...fields } }).items).toEqual([])
  })
  it('updates across boundaries and removes only explicitly', () => {
    const update = { type: 'update', productId: 1, quantity: 4 } as const
    const max = cartReducer(start, update)
    expect(max.items[0]?.quantity).toBe(4)
    const min = cartReducer(max, { ...update, quantity: 1 })
    expect(min.items[0]?.quantity).toBe(1)
    expect(cartReducer(min, { type: 'adjust', productId: 1, delta: -1 }).items).toBe(min.items)
    expect(cartReducer(min, { ...update, productId: 2 }).items).toBe(min.items)
    expect(cartReducer(min, { type: 'remove', productId: 2 }).items).toBe(min.items)
    expect(cartReducer(min, { type: 'remove', productId: 1 }).items).toEqual([])
  })
  it('retains unavailable items and clamps on restock with refreshed prices', () => {
    const refresh = (state: CartState, stock: number) =>
      cartReducer(state, { type: 'reconcile', products: [{ ...product, price: 10, stock }] })
    const unavailable = refresh(start, 0)
    expect(unavailable.items[0]).toMatchObject({ quantity: 2, stock: 0 })
    expect(cartTotals(unavailable.items).subtotal).toBe(20)
    expect(cartReducer(unavailable, add).items).toBe(unavailable.items)
    expect(cartReducer(unavailable, { type: 'adjust', delta: 1, productId: 1 }).items).toBe(
      unavailable.items,
    )
    expect(refresh(unavailable, 1).items[0]?.quantity).toBe(1)
    expect(refresh(start, 1).message).toMatch(/reduced/)
    expect(refresh(start, 8).items[0]?.quantity).toBe(2)
    expect(cartReducer(unavailable, { type: 'remove', productId: 1 }).items).toEqual([])
  })
  it('rounds USD units before summing lines in cents', () => {
    expect(cartTotals([])).toEqual({ subtotal: 0, totalQuantity: 0, uniqueProducts: 0 })
    expect(lineCents({ ...item, price: 1.005 })).toBe(202)
    const next = cartReducer(start, {
      ...add,
      product: { ...product, id: 2, price: 0.2 },
      quantity: 1,
    })
    expect(cartTotals(next.items)).toEqual({ subtotal: 0.4, totalQuantity: 3, uniqueProducts: 2 })
  })
})
describe('saved cart', () => {
  afterEach(() => vi.unstubAllGlobals())
  function mockStorage(raw: string | null) {
    const storage = { getItem: vi.fn(() => raw), setItem: vi.fn() }
    vi.stubGlobal('localStorage', storage)
    return storage
  }
  it.each([null, '{"version":1,"items":[]}'])('loads empty storage %s', (raw) => {
    mockStorage(raw)
    expect(readCart()).toEqual({ items: [], persistence: 'ready' })
  })
  it.each(['{', '{}', '{"version":2,"items":[]}', '{"version":1,"items":1}'])(
    'protects invalid envelopes %s',
    (raw) => {
      const storage = mockStorage(raw)
      expect(readCart()).toEqual({ items: [], persistence: 'recovered' })
      expect(storage.setItem).not.toHaveBeenCalled()
    },
  )
  it('recovers valid rows and caps duplicates using the last valid snapshot', () => {
    const invalid = [
      { productId: -1 },
      { price: -1 },
      { stock: 1.5 },
      { quantity: 0 },
      { quantity: 1.5 },
      { thumbnail: 'data:bad' },
    ]
    mockStorage(
      JSON.stringify({
        version: 1,
        items: [
          item,
          ...invalid.map((fields) => ({ ...item, ...fields })),
          { ...item, title: 'Updated', stock: 3 },
          { ...item, productId: 2, quantity: 9 },
          { ...item, productId: 3, stock: 0 },
        ],
      }),
    )
    expect(readCart()).toEqual({
      persistence: 'recovered',
      items: [
        { ...item, title: 'Updated', quantity: 3, stock: 3 },
        { ...item, productId: 2, quantity: 4 },
        { ...item, productId: 3, stock: 0 },
      ],
    })
  })
  it('round trips only version and items', () => {
    const storage = mockStorage(null)
    expect(writeCart([item])).toBe('ready')
    expect(storage.setItem).toHaveBeenCalledWith(
      cartKey,
      JSON.stringify({ version: 1, items: [item] }),
    )
    mockStorage(storage.setItem.mock.calls[0]![1])
    expect(readCart()).toEqual({ items: [item], persistence: 'ready' })
  })
})
