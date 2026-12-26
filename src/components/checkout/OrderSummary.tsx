import type { ReactNode } from 'react'
import type { OrderSummaryData } from '@/schemas/order.schema'
import { formatPrice } from '@/utils/format-price'

export default function OrderSummary({
  summary,
  children,
}: {
  summary: OrderSummaryData
  children?: ReactNode
}) {
  const { items, totalQuantity, subtotalCents } = summary
  const total = formatPrice(subtotalCents / 100)
  return (
    <section
      aria-labelledby="order-summary"
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="order-summary" className="font-display text-xl font-bold">
          Order summary
        </h2>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">
          {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
        </span>
      </div>
      <ul className="mt-2 divide-y divide-slate-100">
        {items.map((item) => (
          <li key={item.productId} className="flex items-center gap-3 py-4 text-sm">
            <img
              src={item.thumbnail}
              alt=""
              referrerPolicy="no-referrer"
              className="size-14 shrink-0 rounded-lg bg-slate-50 object-contain p-1"
            />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{item.title}</p>
              <p className="mt-1 text-slate-600">
                {item.quantity} × {formatPrice(item.unitCents / 100)}
              </p>
            </div>
            <span className="max-w-1/3 font-semibold tabular-nums">
              <span className="sr-only">Line total </span>
              {formatPrice(item.lineCents / 100)}
            </span>
          </li>
        ))}
      </ul>
      <dl className="space-y-3 border-t border-slate-200 pt-4 tabular-nums">
        <div className="flex flex-wrap justify-between gap-2 text-sm text-slate-700">
          <dt>Subtotal</dt>
          <dd>{total}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2 font-display text-xl font-bold">
          <dt>Total</dt>
          <dd className="text-blue-700">{total}</dd>
        </div>
      </dl>
      {children}
    </section>
  )
}
