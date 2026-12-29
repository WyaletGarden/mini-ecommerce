import { formatPrice } from '@/utils/format-price'
import type { calculatePricing } from '@/utils/pricing'

export default function PriceBreakdown({
  pricing,
}: {
  pricing: ReturnType<typeof calculatePricing>
}) {
  const { subtotalCents, coupon, discountCents, shippingCents, totalCents } = pricing
  return (
    <dl className="space-y-4 border-t border-control pt-5 text-sm text-muted tabular-nums">
      <div className="flex flex-wrap justify-between gap-2">
        <dt>Subtotal</dt>
        <dd className="font-semibold">{formatPrice(subtotalCents / 100)}</dd>
      </div>
      {coupon && (
        <div className="flex flex-wrap justify-between gap-2 font-medium text-success">
          <dt>Discount ({coupon})</dt>
          <dd>{formatPrice(discountCents === 0 ? 0 : -discountCents / 100)}</dd>
        </div>
      )}
      <div className="flex flex-wrap justify-between gap-2">
        <dt>Shipping</dt>
        <dd className={shippingCents === 0 ? 'font-semibold text-success' : 'font-semibold'}>
          {formatPrice(shippingCents / 100)}
        </dd>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-control pt-5 font-display text-lg font-bold text-ink">
        <dt>Total</dt>
        <dd className="text-2xl font-bold tracking-tight text-primary xl:text-3xl">
          {formatPrice(totalCents / 100)}
        </dd>
      </div>
    </dl>
  )
}
