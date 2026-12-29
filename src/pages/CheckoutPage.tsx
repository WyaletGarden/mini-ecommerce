import PurchaseProgress from '@/components/checkout/PurchaseProgress'
import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '@/components/ui/EmptyState'
import LoadingState from '@/components/ui/LoadingState'
import { useCart } from '@/hooks/useCart'

const CheckoutSteps = lazy(() => import('@/components/checkout/CheckoutSteps'))

export default function CheckoutPage() {
  const { items, persistence } = useCart()
  return (
    <section aria-labelledby="checkout-heading" className="pt-1.5">
      <h1 id="checkout-heading" className="sr-only">
        Checkout
      </h1>
      <PurchaseProgress stage="checkout" />
      {persistence === 'recovered' ? (
        <EmptyState
          title="Saved cart needs attention"
          description="Review your cart and replace the saved cart before checkout."
          action={
            <Link className="font-semibold text-primary hover:underline" to="/cart">
              Back to cart
            </Link>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Add a product before checking out."
          action={
            <Link className="font-semibold text-primary hover:underline" to="/products">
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
