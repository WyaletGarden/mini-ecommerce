import { useEffect, useRef } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  CalendarDays,
  Check,
  CircleCheck,
  Package,
  ReceiptText,
  ShoppingBag,
  ShoppingCart,
} from 'lucide-react'
import { OrderItems } from '@/components/checkout/OrderSummary'
import PriceBreakdown from '@/components/checkout/PriceBreakdown'
import Badge from '@/components/ui/Badge'
import { orderSchema } from '@/schemas/order.schema'

export default function OrderConfirmationPage() {
  const { orderId } = useParams()
  const location = useLocation()
  const parsed = orderSchema.safeParse(location.state)
  const order = parsed.success && parsed.data.id === orderId ? parsed.data : null
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    heading.current?.focus()
  }, [location.key])

  return (
    <section aria-labelledby="confirmation-heading" className="space-y-6">
      <div className="flex flex-col items-start gap-5 rounded-2xl bg-linear-to-r from-tint to-control p-6 shadow-card sm:flex-row sm:flex-wrap lg:flex-nowrap lg:items-center lg:p-10">
        {order ? (
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-mint shadow-md sm:size-20">
            <CircleCheck size={44} className="fill-success text-mint" aria-hidden="true" />
          </span>
        ) : (
          <ReceiptText size={48} className="shrink-0 text-primary" aria-hidden="true" />
        )}
        <div className="min-w-0 sm:flex-1">
          <h1
            ref={heading}
            tabIndex={-1}
            id="confirmation-heading"
            className="font-display text-2xl leading-tight font-bold tracking-tight sm:text-[2rem]"
          >
            {order ? 'Order confirmed' : 'Order details unavailable'}
          </h1>
          <p className="mt-3 max-w-xl leading-relaxed text-muted">
            {order
              ? 'This is a simulated order. No payment has been processed.'
              : 'This link has no valid order details. No new order was created.'}
          </p>
          {order && (
            <p className="mt-3 flex items-start gap-2 text-xs font-medium text-success">
              <Check size={16} className="shrink-0" aria-hidden="true" />
              Your order summary is below.
            </p>
          )}
        </div>
        <Link to="/products" className="primary-link w-full lg:w-60">
          <ShoppingBag aria-hidden="true" size={18} />
          Continue Shopping
        </Link>
      </div>
      {order && (
        <>
          <div className="panel flex items-center gap-3 p-4 text-sm text-muted">
            <ShoppingCart
              className="size-8 shrink-0 rounded-full bg-mint p-2 text-success"
              aria-hidden="true"
            />
            Purchased items were cleared from your cart at confirmation.
          </div>
          <div className="checkout-grid">
            <div className="min-w-0 space-y-6 lg:col-span-8">
              <div className="panel space-y-6 p-4 sm:p-6">
                <div>
                  <h2 className="text-xs font-bold tracking-wide text-muted uppercase">
                    NovaStore order
                  </h2>
                  <p className="mt-2 font-display text-lg font-bold text-primary sm:text-xl">
                    Order ID: {order.id}
                  </p>
                </div>
                <dl className="grid gap-4 sm:grid-cols-3">
                  {(
                    [
                      [
                        CalendarDays,
                        'Order date',
                        <time dateTime={order.createdAt}>
                          {new Date(order.createdAt).toLocaleString('en-US', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </time>,
                      ],
                      [Package, 'Total quantity', order.totalQuantity],
                      [ReceiptText, 'Currency', order.currency],
                    ] as const
                  ).map(([Icon, label, value]) => (
                    <div key={label} className="rounded-xl bg-tint p-4">
                      <dt className="flex items-center gap-2 text-xs text-muted">
                        <Icon size={16} aria-hidden="true" />
                        {label}
                      </dt>
                      <dd className="mt-2 font-display text-sm font-bold">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <section className="panel space-y-5 p-4 sm:p-6">
                <h2 className="font-display text-lg font-bold">Order items</h2>
                <OrderItems items={order.items} />
              </section>
            </div>
            <section className="summary-panel">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold">Order summary</h2>
                <Badge variant="success">Confirmed</Badge>
              </div>
              <PriceBreakdown pricing={order} />
              <p className="rounded-xl bg-tint p-4 text-sm leading-relaxed text-muted">
                This receipt is available in this browser history entry. The link alone won’t open
                it.
              </p>
            </section>
          </div>
        </>
      )}
    </section>
  )
}
