export const DISCOUNT_CODE = 'JUNIOR10'
export type Coupon = typeof DISCOUNT_CODE | null

export function calculatePricing(subtotalCents: number, coupon: Coupon) {
  // Shipping depends on merchandise before discounts. Round the discount once, half cents up.
  const shippingCents = subtotalCents < 10_000 ? 500 : 0
  const discountCents =
    coupon === DISCOUNT_CODE ? Math.min(2_000, Math.round(subtotalCents / 10)) : 0
  return {
    subtotalCents,
    coupon,
    shippingCents,
    discountCents,
    totalCents: subtotalCents - discountCents + shippingCents,
  }
}
