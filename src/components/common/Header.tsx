import { Menu, Search, ShoppingBag, Truck, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import Container from '@/components/common/Container'
import { formatPrice } from '@/utils/format-price'
import { FREE_SHIPPING_CENTS } from '@/utils/pricing'
import {
  parseProductListingState,
  serializeProductListingState,
} from '@/utils/product-listing-state'

export default function Header({
  cartCount = 0,
  message,
}: {
  cartCount?: number
  message?: string
}) {
  const location = useLocation()
  return (
    <header className="site-header z-30 bg-canvas/95 shadow-[0_1px_8px_rgb(0_0_0/4%)]">
      <div className="flex min-h-[34px] items-center justify-center gap-2 bg-primary px-3 py-1.5 text-center text-xs font-semibold text-white">
        <span
          role="status"
          aria-atomic="true"
          className="cart-notice line-clamp-2 empty:sr-only"
          title={message}
        >
          {message}
        </span>
        {!message && (
          <>
            <Truck size={16} aria-hidden="true" />
            Free shipping on orders of {formatPrice(FREE_SHIPPING_CENTS / 100)} or more
          </>
        )}
      </div>
      <Container className="flex min-h-16 flex-wrap items-center gap-2 py-2 sm:gap-6 lg:min-h-20 lg:gap-10">
        <HeaderNavigation key={location.key} cartCount={cartCount} />
      </Container>
    </header>
  )
}

function HeaderNavigation({ cartCount }: { cartCount: number }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.pathname === '/products' ? location.search : '')
  const filters = parseProductListingState(params)
  const cartLabel = cartCount ? `Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}` : 'Cart'
  const link =
    'inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-muted hover:bg-control hover:text-primary aria-[current=page]:font-bold aria-[current=page]:text-primary'
  return (
    <>
      <Link
        to="/products"
        className="mr-auto flex items-center gap-2 rounded-lg font-display text-xl font-extrabold tracking-tight text-primary sm:mr-0"
      >
        <img src="/favicon.svg" width="36" height="36" alt="" />
        NovaStore
      </Link>
      <nav
        aria-label="Main navigation"
        className="flex min-w-0 items-center sm:flex-1 sm:gap-6 lg:gap-10"
      >
        <NavLink to="/products" className={`${link} max-sm:hidden`}>
          Products
        </NavLink>
        <form
          aria-label="Catalog lookup"
          className="ml-auto hidden min-w-0 flex-1 items-center gap-2 rounded-xl bg-tint px-3 text-muted focus-within:ring-2 focus-within:ring-bright md:flex md:max-w-[25rem]"
          onSubmit={(event) => {
            event.preventDefault()
            const q = String(new FormData(event.currentTarget).get('q') ?? '').trim()
            const search = serializeProductListingState(
              { ...filters, q, page: 1 },
              params,
            ).toString()
            navigate({ pathname: '/products', search, hash: '#catalog' })
          }}
        >
          <Search size={17} aria-hidden="true" />
          <input
            name="q"
            type="search"
            defaultValue={filters.q}
            placeholder="Search the catalog"
            aria-label="Search catalog"
            className="min-h-10 min-w-0 flex-1 bg-transparent text-sm placeholder:text-muted focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-md bg-line px-2 py-1 text-xs font-semibold hover:text-primary"
          >
            Search
          </button>
        </form>
        <NavLink
          aria-label={cartLabel}
          to="/cart"
          className="relative grid size-11 place-items-center rounded-xl text-muted hover:bg-control aria-[current=page]:text-primary sm:ml-auto md:ml-0"
        >
          <ShoppingBag size={23} aria-hidden="true" />
          {cartCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 right-0 min-w-5 rounded-full bg-success px-1 text-center text-xs leading-5 font-bold text-white"
            >
              {cartCount}
            </span>
          )}
        </NavLink>
      </nav>
      <button
        ref={toggle}
        type="button"
        className="grid size-11 place-items-center rounded-xl text-muted hover:bg-control sm:hidden"
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false)
        }}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        hidden={!open}
        className="w-full border-t border-line pt-2 sm:hidden"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setOpen(false)
            toggle.current?.focus()
          }
        }}
      >
        <div className="grid gap-1">
          <NavLink to="/products" onClick={() => setOpen(false)} className={link}>
            Products
          </NavLink>
          <NavLink
            aria-label={cartLabel}
            to="/cart"
            onClick={() => setOpen(false)}
            className={link}
          >
            Cart{cartCount > 0 && ` (${cartCount})`}
          </NavLink>
        </div>
      </nav>
    </>
  )
}
