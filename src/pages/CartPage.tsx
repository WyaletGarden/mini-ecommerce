import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Trash2, Truck } from 'lucide-react'
import QuantitySelector from '@/components/ui/QuantitySelector'
import PurchaseProgress from '@/components/checkout/PurchaseProgress'
import ItemThumbnail from '@/components/checkout/ItemThumbnail'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import PriceBreakdown from '@/components/checkout/PriceBreakdown'
import EmptyState from '@/components/ui/EmptyState'
import { useCart } from '@/hooks/useCart'
import { cartAmounts, lineCents, type CartItem } from '@/utils/cart'
import { calculatePricing, DISCOUNT_CODE, FREE_SHIPPING_CENTS } from '@/utils/pricing'
import { formatPrice } from '@/utils/format-price'
import { isOrderable } from '@/utils/order'

function CartLine({ item }: { item: CartItem }) {
  const { dispatch } = useCart()
  const { productId, title, thumbnail, price, stock, quantity } = item

  return (
    <li className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-5 sm:grid-cols-[auto_1fr_auto_auto_auto] sm:gap-4">
      <ItemThumbnail src={thumbnail} title={title} />
      <div className="min-w-0">
        <h2 className="font-display text-sm font-bold sm:text-base">
          <Link
            to={`/products/${productId}`}
            title={title}
            className="line-clamp-3 rounded-sm hover:text-primary hover:underline"
          >
            {title}
          </Link>
        </h2>
        <p className={`mt-1 text-xs font-medium ${stock ? 'text-success' : 'text-danger'}`}>
          {stock ? `${stock} in stock` : 'Unavailable · Out of stock'}
        </p>
      </div>
      <div className="col-span-3 row-start-2 flex flex-wrap items-center justify-between gap-2 sm:contents">
        <QuantitySelector
          productName={title}
          quantity={quantity}
          maximum={stock}
          onAdjust={(delta) => dispatch({ type: 'adjust', productId, delta })}
        />
        <div className="ml-auto text-right sm:min-w-24 sm:max-w-36">
          <p className="font-display font-bold text-primary">
            <span className="sr-only">Line total </span>
            {formatPrice(lineCents(item) / 100)}
          </p>
          <p className="mt-1 text-xs text-muted">{formatPrice(price)} each</p>
        </div>
      </div>
      <button
        type="button"
        aria-label={`Remove ${title}`}
        className="col-start-3 row-start-1 justify-self-end grid size-10 place-items-center rounded-xl text-muted hover:bg-red-50 hover:text-danger sm:col-auto sm:row-auto"
        onClick={() => dispatch({ type: 'remove', productId })}
      >
        <Trash2 size={17} aria-hidden="true" />
      </button>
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
        <span className="font-semibold text-success">{coupon} applied</span>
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
      className="grid grid-cols-[1fr_auto] items-start gap-2"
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
        placeholder={DISCOUNT_CODE}
        autoComplete="off"
        value={code}
        onChange={(event) => {
          setCode(event.target.value)
          setInvalid(false)
        }}
        error={invalid ? 'Invalid discount code.' : undefined}
      />
      <Button type="submit" className="mt-[26px] min-h-12" disabled={!code.trim()}>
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
    <Link className="back-link" to="/products">
      <ArrowLeft size={16} aria-hidden="true" />
      Continue Shopping
    </Link>
  )
  const title = (
    <h1 id="cart-heading" className="panel-title">
      Shopping Cart
    </h1>
  )
  return (
    <section aria-labelledby="cart-heading" className="pt-1.5">
      {items.length === 0 ? (
        <div className="mt-6 space-y-6">
          {title}
          <EmptyState
            title="Your cart is empty"
            description="Browse products to find something to add."
            action={back}
          />
        </div>
      ) : (
        <>
          <PurchaseProgress stage="cart" />
          <div className="checkout-grid">
            <div className="panel p-4 sm:p-6 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3 border-b border-control pb-5">
                {title}
                <span className="rounded-full bg-line px-3 py-1 text-xs font-semibold">
                  {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
                </span>
              </div>
              <ul className="divide-y divide-control border-b border-control">
                {items.map((item) => (
                  <CartLine item={item} key={item.productId} />
                ))}
              </ul>
              <div className="mt-3">{back}</div>
            </div>
            <aside className="summary-panel" aria-labelledby="summary">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-control pb-4">
                <h2 id="summary" className="font-display text-lg font-bold">
                  Cart Summary
                </h2>
                <span className="text-xs text-muted">Total quantity {totalQuantity}</span>
              </div>
              <DiscountCode />
              <PriceBreakdown
                pricing={calculatePricing(cartAmounts(items).subtotalCents, coupon)}
              />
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
                Checkout <ArrowRight aria-hidden="true" size={18} />
              </Button>
              {!ready && (
                <p className="text-center text-sm text-muted">
                  {persistence === 'recovered'
                    ? 'Replace the saved cart before checkout.'
                    : 'Resolve unavailable or invalid items before checkout.'}
                </p>
              )}
              <p className="flex items-start gap-2 border-t border-control pt-4 text-xs leading-relaxed text-muted">
                <Truck aria-hidden="true" size={18} className="shrink-0 text-success" />
                Free shipping from {formatPrice(FREE_SHIPPING_CENTS / 100)} before discounts.
              </p>
            </aside>
          </div>
        </>
      )}
    </section>
  )
}
