import { ShoppingCart } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

export default function Header() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link to="/products" className="text-xl font-bold">
          Mini E-Commerce
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-6">
          <NavLink
            to="/products"
            className={({ isActive }) =>
              isActive ? 'font-semibold text-gray-900' : 'text-gray-500 hover:text-gray-900'
            }
          >
            Products
          </NavLink>

          <NavLink to="/cart" className="flex items-center gap-2">
            <ShoppingCart size={20} aria-hidden="true" />
            <span>Cart</span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
