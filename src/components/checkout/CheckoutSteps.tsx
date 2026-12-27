import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Pencil } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Button from '@/components/ui/Button'
import OrderSummary from '@/components/checkout/OrderSummary'
import ShippingFields from '@/components/checkout/ShippingFields'
import { useCart } from '@/hooks/useCart'
import { useCheckout } from '@/hooks/useCheckout'
import { checkoutSchema, type ShippingInfo } from '@/schemas/checkout.schema'
import { isOrderable, orderSummary } from '@/utils/order'

const back = (
  <Link
    to="/cart"
    className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-blue-800 hover:underline"
  >
    <ArrowLeft size={16} aria-hidden="true" /> Back to cart
  </Link>
)

export default function CheckoutSteps() {
  const { items, coupon } = useCart()
  const { state, retry, review, edit, confirm } = useCheckout()
  const form = useForm<ShippingInfo>({ resolver: zodResolver(checkoutSchema) })
  const heading = useRef<HTMLHeadingElement>(null)
  const reviewing = state.step === 'review' || state.step === 'confirming'
  const checking = state.step === 'checking' || state.step === 'confirming'
  const shipping = form.getValues()
  const validCart = isOrderable(items)

  useEffect(() => {
    if (!checking && !document.activeElement?.closest('#shipping')) heading.current?.focus()
  }, [checking, state.step])

  const submit = form.handleSubmit((data) => {
    if (state.step !== 'shipping') return
    form.reset(data)
    review()
  })

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(22rem,2fr)]">
      <div className="min-w-0">
        <section
          aria-labelledby="checkout-step"
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <div>
            <p className="mb-1 text-sm font-semibold text-blue-700">
              Step {reviewing ? 2 : 1} of 2
            </p>
            <h2
              id="checkout-step"
              ref={heading}
              tabIndex={-1}
              className="font-display text-xl font-bold sm:text-2xl"
            >
              {reviewing ? 'Review your order' : 'Shipping information'}
            </h2>
          </div>
          {checking && (
            <p role="status" className="text-sm font-medium text-blue-800">
              Checking prices and availability…
            </p>
          )}
          {'message' in state && state.message && (
            <div
              role="alert"
              className="space-y-3 rounded-lg bg-amber-50 p-4 text-sm text-amber-950"
            >
              <p>{state.message}</p>
              {state.step === 'blocked' && (
                <Button variant="outline" onClick={retry}>
                  Retry product check
                </Button>
              )}
            </div>
          )}
          {reviewing ? (
            <>
              <h3 className="font-semibold">Shipping information</h3>
              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                {[
                  ['Full name', shipping.fullName],
                  ['Email', shipping.email],
                  ['Phone number', shipping.phone],
                  ['Shipping address', shipping.address],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-slate-600">{label}</dt>
                    <dd className="mt-1 font-medium whitespace-pre-line">{value}</dd>
                  </div>
                ))}
              </dl>
              <Button variant="outline" disabled={checking} onClick={edit}>
                <Pencil size={16} aria-hidden="true" />
                Edit shipping information
              </Button>
            </>
          ) : (
            <>
              {validCart && (
                <form id="shipping" noValidate onSubmit={submit}>
                  <ShippingFields form={form} />
                </form>
              )}
              <Button
                type="submit"
                form="shipping"
                className="w-full sm:w-auto"
                size="lg"
                disabled={state.step !== 'shipping' || form.formState.isSubmitting}
              >
                Review order <ArrowRight size={18} aria-hidden="true" />
              </Button>
            </>
          )}
        </section>
        <div className="mt-2">{back}</div>
      </div>
      <OrderSummary summary={orderSummary(items, coupon)}>
        <p className="mt-5 text-sm text-slate-600">
          This is a simulated order. No payment will be taken.
        </p>
        {reviewing && (
          <Button
            className="mt-4 w-full"
            size="lg"
            isLoading={checking}
            loadingText="Verifying order…"
            onClick={(event) => {
              // A second click on Review must never count as explicit confirmation.
              if (event.detail > 1) return
              if (checkoutSchema.safeParse(form.getValues()).success) confirm()
              else edit()
            }}
          >
            <Check size={18} aria-hidden="true" /> Confirm order
          </Button>
        )}
      </OrderSummary>
    </div>
  )
}
