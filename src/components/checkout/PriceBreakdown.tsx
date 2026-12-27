import { formatPrice } from '@/utils/format-price'
import type { calculatePricing } from '@/utils/pricing'

export default function PriceBreakdown({
  pricing,
}: {
  pricing: ReturnType<typeof calculatePricing>
}) {
  const { subtotalCents, coupon, discountCents, shippingCents, totalCents } = pricing
  return (
    <dl className="space-y-3 border-t border-slate-200 pt-4 text-sm text-slate-700 tabular-nums">
      <div className="flex flex-wrap justify-between gap-2">
        <dt>Subtotal</dt>
        <dd>{formatPrice(subtotalCents / 100)}</dd>
      </div>
      {coupon && (
        <div className="flex flex-wrap justify-between gap-2 font-medium text-emerald-800">
          <dt>Discount ({coupon})</dt>
          <dd>{formatPrice(discountCents === 0 ? 0 : -discountCents / 100)}</dd>
        </div>
      )}
      <div className="flex flex-wrap justify-between gap-2">
        <dt>Shipping</dt>
        <dd>{formatPrice(shippingCents / 100)}</dd>
      </div>
      <div className="flex flex-wrap justify-between gap-2 font-display text-xl font-bold text-slate-950">
        <dt>Total</dt>
        <dd className="text-blue-700">{formatPrice(totalCents / 100)}</dd>
      </div>
    </dl>
  )
}
