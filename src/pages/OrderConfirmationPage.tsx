import { useEffect, useRef } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowRight, CircleCheck, ReceiptText } from 'lucide-react'
import OrderSummary from '@/components/checkout/OrderSummary'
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
    <section
      aria-labelledby="confirmation-heading"
      className="mx-auto max-w-2xl space-y-6 wrap-anywhere"
    >
      <div className="space-y-3 text-center">
        {order ? (
          <CircleCheck
            className="mx-auto size-16 rounded-full bg-emerald-50 p-3 text-emerald-700"
            aria-hidden="true"
          />
        ) : (
          <ReceiptText className="mx-auto size-12 text-slate-500" aria-hidden="true" />
        )}
        <h1
          ref={heading}
          tabIndex={-1}
          id="confirmation-heading"
          className="font-display text-3xl font-bold tracking-tight text-slate-950"
        >
          {order ? 'Order confirmed' : 'Order details unavailable'}
        </h1>
        <p className="text-slate-700">
          {order
            ? 'This is a simulated order. No payment has been processed.'
            : 'This link has no valid order details. No new order was created.'}
        </p>
        {order && <p className="font-mono text-sm text-slate-700">Order ID: {order.id}</p>}
      </div>
      {order && <OrderSummary summary={order} />}
      <div className="text-center">
        <Link
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 font-semibold text-white hover:bg-blue-700"
          to="/products"
        >
          Continue Shopping <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
