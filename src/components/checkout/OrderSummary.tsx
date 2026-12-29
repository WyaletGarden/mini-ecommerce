import type { ReactNode } from 'react'
import type { OrderSummaryData } from '@/schemas/order.schema'
import { formatPrice } from '@/utils/format-price'
import PriceBreakdown from './PriceBreakdown'
import ItemThumbnail from './ItemThumbnail'

export function OrderItems({
  items,
  compact = false,
}: {
  items: OrderSummaryData['items']
  compact?: boolean
}) {
  return (
    <ul className={compact ? 'divide-y divide-control' : 'space-y-4'}>
      {items.map((item) => (
        <li
          key={item.productId}
          className={`flex flex-wrap items-center gap-3 text-sm ${compact ? 'py-3' : 'rounded-xl bg-tint p-3 sm:gap-4 sm:p-4'}`}
        >
          <ItemThumbnail title={item.title} src={item.thumbnail} compact={compact} />
          <div className="min-w-20 flex-1">
            <p className="font-display font-bold">{item.title}</p>
            <p className="mt-1 text-xs text-muted">
              {item.quantity} × {formatPrice(item.unitCents / 100)}
            </p>
          </div>
          <span className="ml-auto font-semibold tabular-nums">
            <span className="sr-only">Line total </span>
            {formatPrice(item.lineCents / 100)}
          </span>
        </li>
      ))}
    </ul>
  )
}

export default function OrderSummary({
  summary,
  children,
}: {
  summary: OrderSummaryData
  children?: ReactNode
}) {
  const { items, totalQuantity } = summary
  return (
    <section aria-labelledby="order-summary" className="summary-panel">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-control pb-4">
        <h2 id="order-summary" className="font-display text-lg font-bold">
          Order summary
        </h2>
        <span className="text-xs font-semibold text-muted">
          {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
        </span>
      </div>
      <OrderItems items={items} compact />
      <PriceBreakdown pricing={summary} />
      {children}
    </section>
  )
}
