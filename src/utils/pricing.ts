export const DISCOUNT_CODE = 'JUNIOR10'
export const FREE_SHIPPING_CENTS = 10_000
export const DISCOUNT_CAP_CENTS = 2_000
export type Coupon = typeof DISCOUNT_CODE | null

export function calculatePricing(subtotalCents: number, coupon: Coupon) {
  // Shipping depends on merchandise before discounts. Round the discount once, half cents up.
  const shippingCents = subtotalCents < FREE_SHIPPING_CENTS ? 500 : 0
  const discountCents =
    coupon === DISCOUNT_CODE ? Math.min(DISCOUNT_CAP_CENTS, Math.round(subtotalCents / 10)) : 0
  return {
    subtotalCents,
    coupon,
    shippingCents,
    discountCents,
    totalCents: subtotalCents - discountCents + shippingCents,
  }
}
