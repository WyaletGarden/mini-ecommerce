import { Menu, ShoppingCart, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Container from '@/components/common/Container'

interface HeaderProps {
  cartCount?: number
}

export default function Header({ cartCount = 0 }: HeaderProps) {
  const location = useLocation()
  return (
    <header className="border-b border-slate-200 bg-white">
      <Container className="flex min-h-16 flex-wrap items-center justify-between gap-3 py-2">
        <HeaderNavigation key={location.key} cartCount={cartCount} />
      </Container>
    </header>
  )
}

function HeaderNavigation({ cartCount }: Required<HeaderProps>) {
  const [menuOpen, setMenuOpen] = useState(false)
  const cartLabel = cartCount ? `Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}` : 'Cart'
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors ${isActive ? 'bg-blue-50 text-blue-900' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`

  return (
    <>
      <Link
        to="/products"
        className="rounded-md font-display text-lg font-bold tracking-tight text-slate-950 sm:text-xl"
      >
        NovaStore
      </Link>
      <nav aria-label="Main navigation" className="hidden items-center gap-1 sm:flex">
        <NavLink to="/products" className={navClass}>
          Products
        </NavLink>
        <NavLink aria-label={cartLabel} to="/cart" className={navClass}>
          <ShoppingCart size={18} aria-hidden="true" />
          <span>Cart</span>
          {cartCount > 0 && (
            <span
              className="rounded-full bg-blue-700 px-2 py-0.5 text-xs text-white"
              aria-label={`${cartCount} items`}
            >
              {cartCount}
            </span>
          )}
        </NavLink>
      </nav>
      <button
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 sm:hidden"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="mobile-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
        className="w-full border-t border-slate-100 pt-2 sm:hidden"
      >
        <div className="grid gap-1">
          <NavLink to="/products" onClick={() => setMenuOpen(false)} className={navClass}>
            Products
          </NavLink>
          <NavLink
            aria-label={cartLabel}
            to="/cart"
            onClick={() => setMenuOpen(false)}
            className={navClass}
          >
            <ShoppingCart size={18} aria-hidden="true" /> Cart{cartCount > 0 && ` (${cartCount})`}
          </NavLink>
        </div>
      </nav>
    </>
  )
}
