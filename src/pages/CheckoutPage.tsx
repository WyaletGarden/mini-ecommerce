import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '@/components/ui/EmptyState'
import LoadingState from '@/components/ui/LoadingState'
import { useCart } from '@/hooks/useCart'

const CheckoutSteps = lazy(() => import('@/components/checkout/CheckoutSteps'))

export default function CheckoutPage() {
  const { items, persistence } = useCart()
  return (
    <section aria-labelledby="checkout-heading" className="wrap-anywhere">
      <h1
        id="checkout-heading"
        className="mb-6 font-display text-3xl font-bold tracking-tight text-slate-950"
      >
        Checkout
      </h1>
      {persistence === 'recovered' ? (
        <EmptyState
          title="Saved cart needs attention"
          description="Review your cart and replace the saved cart before checkout."
          action={
            <Link className="font-semibold text-blue-800 hover:underline" to="/cart">
              Back to cart
            </Link>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Add a product before checking out."
          action={
            <Link className="font-semibold text-blue-800 hover:underline" to="/products">
              Continue Shopping
            </Link>
          }
        />
      ) : (
        <Suspense fallback={<LoadingState message="Loading checkout…" />}>
          <CheckoutSteps />
        </Suspense>
      )}
    </section>
  )
}
