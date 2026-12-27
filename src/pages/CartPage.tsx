import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Minus, Plus, Trash2 } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import PriceBreakdown from '@/components/checkout/PriceBreakdown'
import EmptyState from '@/components/ui/EmptyState'
import { useCart } from '@/hooks/useCart'
import { cartAmounts, lineCents, type CartItem } from '@/utils/cart'
import { calculatePricing, DISCOUNT_CODE } from '@/utils/pricing'
import { formatPrice } from '@/utils/format-price'
import { isOrderable } from '@/utils/order'

function CartLine({ item }: { item: CartItem }) {
  const { dispatch } = useCart()
  const { productId, title, thumbnail, price, stock, quantity } = item
  const [failed, setFailed] = useState('')
  return (
    <li className="grid min-w-0 grid-cols-[auto_1fr] gap-4 p-4 sm:gap-6 sm:p-6">
      <div className="flex size-20 items-center justify-center rounded-xl bg-slate-50 p-2 text-center text-xs text-slate-600 sm:size-28">
        {failed === thumbnail ? (
          <span role="img" aria-label={`Image unavailable for ${title}`}>
            Image unavailable
          </span>
        ) : (
          <img
            src={thumbnail}
            alt={title}
            onError={() => setFailed(thumbnail)}
            className="size-full object-contain"
          />
        )}
      </div>
      <div className="min-w-0">
        <h2 className="font-semibold text-slate-950">
          <Link
            to={`/products/${productId}`}
            className="rounded-sm hover:text-blue-800 hover:underline"
          >
            {title}
          </Link>
        </h2>
        <p className="mt-1 text-sm text-slate-700">{formatPrice(price)} each</p>
        <p className={`mt-1 text-sm font-medium ${stock ? 'text-emerald-800' : 'text-red-800'}`}>
          {stock ? `${stock} in stock` : 'Unavailable · Out of stock'}
        </p>
      </div>
      <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 sm:col-start-2 sm:col-span-1">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            aria-label={`Decrease quantity for ${title}`}
            disabled={!stock || quantity <= 1}
            onClick={() => dispatch({ type: 'adjust', productId, delta: -1 })}
          >
            <Minus size={16} aria-hidden="true" />
          </Button>
          <output
            aria-label={`Quantity for ${title}`}
            className="min-w-7 text-center font-semibold"
          >
            {quantity}
          </output>
          <Button
            size="sm"
            variant="outline"
            aria-label={`Increase quantity for ${title}`}
            disabled={quantity >= stock}
            onClick={() => dispatch({ type: 'adjust', productId, delta: 1 })}
          >
            <Plus size={16} aria-hidden="true" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-label={`Remove ${title}`}
            className="hover:text-red-800"
            onClick={() => dispatch({ type: 'remove', productId })}
          >
            <Trash2 size={16} aria-hidden="true" />
            Remove
          </Button>
        </div>
        <p className="ml-auto font-display text-lg font-bold text-blue-700">
          <span className="sr-only">Line total </span>
          {formatPrice(lineCents(item) / 100)}
        </p>
      </div>
    </li>
  )
}

function DiscountCode() {
  const { coupon, dispatch } = useCart()
  const [code, setCode] = useState('')
  const [invalid, setInvalid] = useState(false)

  if (coupon) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-semibold text-emerald-800">{coupon} applied</span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => dispatch({ type: 'coupon', coupon: null })}
        >
          Remove code
        </Button>
      </div>
    )
  }

  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (code.trim() !== DISCOUNT_CODE) {
          setInvalid(true)
          event.currentTarget.querySelector('input')?.focus()
          return
        }
        dispatch({ type: 'coupon', coupon: DISCOUNT_CODE })
        setCode('')
      }}
    >
      <Input
        label="Discount code"
        autoComplete="off"
        value={code}
        onChange={(event) => {
          setCode(event.target.value)
          setInvalid(false)
        }}
        error={invalid ? 'Invalid discount code.' : undefined}
      />
      <Button variant="outline" type="submit" className="w-full" disabled={!code.trim()}>
        Apply
      </Button>
    </form>
  )
}

export default function CartPage() {
  const { items, totalQuantity, coupon, persistence } = useCart()
  const navigate = useNavigate()
  const ready = persistence !== 'recovered' && isOrderable(items)
  const back = (
    <Link
      className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-blue-800 hover:bg-blue-50"
      to="/products"
    >
      <ArrowLeft aria-hidden="true" size={16} />
      Continue Shopping
    </Link>
  )
  return (
    <section aria-labelledby="cart-heading" className="wrap-anywhere">
      <h1
        id="cart-heading"
        className="mb-6 font-display text-3xl font-bold tracking-tight text-slate-950"
      >
        Shopping Cart
      </h1>
      {items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Browse products to find something to add."
          action={back}
        />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
          <div className="min-w-0 space-y-3">
            <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-sm">
              {items.map((item) => (
                <CartLine key={item.productId} item={item} />
              ))}
            </ul>
            {back}
          </div>
          <aside
            aria-labelledby="summary"
            className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 id="summary" className="font-display text-xl font-bold">
              Cart Summary
            </h2>
            <dl className="space-y-4">
              <div className="flex justify-between text-slate-700">
                <dt>Total quantity</dt>
                <dd>{totalQuantity}</dd>
              </div>
            </dl>
            <DiscountCode />
            <PriceBreakdown pricing={calculatePricing(cartAmounts(items).subtotalCents, coupon)} />
            {items.some((item) => !item.stock) && (
              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
                Totals include unavailable products. You can remove them or check back later.
              </p>
            )}
            <Button
              disabled={!ready}
              onClick={() => navigate('/checkout')}
              size="lg"
              className="w-full"
            >
              Checkout
            </Button>
            {!ready && (
              <p className="text-center text-sm text-slate-600">
                {persistence === 'recovered'
                  ? 'Replace the saved cart before checkout.'
                  : 'Resolve unavailable or invalid items before checkout.'}
              </p>
            )}
          </aside>
        </div>
      )}
    </section>
  )
}
