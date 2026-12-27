import { describe, expect, it } from 'vitest'
import { orderSchema } from '@/schemas/order.schema'
import { createOrder, orderSummary } from '@/utils/order'

const item = {
  productId: 7,
  title: 'Pencil',
  quantity: 3,
  price: 1.005,
  stock: 5,
  thumbnail: 'https://example.org/pencil',
}
const other = { ...item, productId: 8, title: 'Ink', quantity: 1, price: 0.1 }

describe('simulated order', () => {
  it.each([
    [99.99, null, 500, 0, 10499],
    [99.99, 'JUNIOR10', 500, 1000, 9499],
    [100, 'JUNIOR10', 0, 1000, 9000],
    [200, 'JUNIOR10', 0, 2000, 18000],
    [240, 'JUNIOR10', 0, 2000, 22000],
    [1.04, 'JUNIOR10', 500, 10, 594],
    [1.05, 'JUNIOR10', 500, 11, 594],
  ] as const)(
    'prices a $%s subtotal with code %s',
    (price, coupon, shippingCents, discountCents, totalCents) => {
      const order = createOrder([{ ...item, quantity: 1, price }], coupon)
      expect(order).toMatchObject({ coupon, shippingCents, discountCents, totalCents })
    },
  )

  it('rejects an unrecognized code or altered charges even if the lines are valid', () => {
    const order = createOrder([item], 'JUNIOR10')
    for (const change of [
      { coupon: 'OTHER' },
      { coupon: null },
      { shippingCents: 0, totalCents: 272 },
      { discountCents: 80, totalCents: 723 },
      { totalCents: 1 },
    ]) {
      expect(orderSchema.safeParse({ ...order, ...change }).success).toBe(false)
    }
  })

  it('snapshots the exact reviewed cents and quantity without cart references', () => {
    const items = [{ ...item }, other]
    const order = createOrder(items)
    expect(order).toMatchObject({
      ...orderSummary(items),
      status: 'confirmed',
      currency: 'USD',
      subtotalCents: 313,
      totalQuantity: 4,
    })
    expect(createOrder(items).id).not.toBe(order.id)
    expect(new Date(order.createdAt).toISOString()).toBe(order.createdAt)
    items[0]!.quantity = 1
    items.pop()
    expect(order.items).toHaveLength(2)
    expect(order.items[0]).toEqual({
      productId: 7,
      title: item.title,
      thumbnail: item.thumbnail,
      quantity: 3,
      unitCents: 101,
      lineCents: 303,
    })
  })

  it.each([
    { items: [] },
    { items: [item, item] },
    { items: [{ ...item, stock: 0 }] },
    { items: [{ ...item, quantity: 6 }] },
    { items: [{ ...item, price: Number.MAX_SAFE_INTEGER }] },
    { items: [{ ...item, price: -1 }] },
  ])('rejects an invalid cart %o', ({ items }) => {
    expect(() => createOrder(items)).toThrow()
  })

  it.each([
    { id: '' },
    { status: 'pending' },
    { currency: 'EUR' },
    { createdAt: 'today' },
    { subtotalCents: 302 },
    { totalQuantity: 4 },
    { items: [] },
    { address: 'extra field' },
  ])('rejects invalid metadata or totals %o', (fields) => {
    expect(orderSchema.safeParse({ ...createOrder([item]), ...fields }).success).toBe(false)
  })

  it.each([
    { unitCents: 1.01 },
    { quantity: 0 },
    { quantity: 1.5 },
    { lineCents: 300 },
    { unitCents: 100 },
    { productId: 0 },
  ])('rejects invalid or inconsistent lines %o', (fields) => {
    const order = createOrder([item])
    expect(
      orderSchema.safeParse({ ...order, items: [{ ...order.items[0], ...fields }] }).success,
    ).toBe(false)
  })

  it('rejects duplicates even with consistent totals', () => {
    const order = createOrder([item])
    expect(
      orderSchema.safeParse({
        ...order,
        items: [...order.items, ...order.items],
        totalQuantity: 6,
        subtotalCents: 606,
        totalCents: 1106,
      }).success,
    ).toBe(false)
  })
})
