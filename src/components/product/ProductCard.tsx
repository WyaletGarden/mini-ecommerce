import { useContext, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ShoppingCart, Star } from 'lucide-react'
import { CartContext } from '@/hooks/useCart'
import type { Product } from '@/types/product.types'
import { formatPrice } from '@/utils/format-price'

export default function ProductCard({ product }: { product: Product }) {
  const location = useLocation()
  const cart = useContext(CartContext)
  const current = cart?.items.find((item) => item.productId === product.id)
  const stock = current?.stock ?? product.stock
  const [failed, setFailed] = useState('')
  const detail = {
    to: `/products/${product.id}`,
    state: { from: location.pathname + location.search },
  }
  return (
    <article className="panel group flex flex-col p-3 transition hover:-translate-y-0.5 hover:shadow-lift">
      <Link
        {...detail}
        aria-label={`View ${product.title}`}
        className="media-stage flex aspect-square items-center justify-center overflow-hidden rounded-xl"
      >
        {product.thumbnail && failed !== product.thumbnail ? (
          <img
            src={product.thumbnail}
            loading="lazy"
            alt={product.title}
            onError={() => setFailed(product.thumbnail)}
            className="size-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span
            className="p-2 text-center text-xs text-muted"
            role="img"
            aria-label={`Image unavailable for ${product.title}`}
          >
            Image unavailable
          </span>
        )}
      </Link>
      <p className="mt-3 truncate text-[11px] font-semibold tracking-wide text-muted uppercase">
        {product.brand || product.category.replaceAll('-', ' ')}
      </p>
      <h3 className="mt-1 font-display text-base leading-6 font-bold group-hover:text-primary">
        <Link {...detail} title={product.title} className="line-clamp-2">
          {product.title}
        </Link>
      </h3>
      <div className="mt-1.5 mb-4 flex flex-wrap items-center gap-2 text-xs text-muted">
        <span
          role="img"
          className="inline-flex items-center gap-1 font-semibold text-ink"
          aria-label={`Rating ${product.rating.toFixed(1)} out of 5`}
        >
          <Star aria-hidden="true" className="size-4 fill-rating text-rating" />
          {product.rating.toFixed(1)}
        </span>
        {product.reviews && (
          <span>
            ({product.reviews.length} {product.reviews.length === 1 ? 'review' : 'reviews'})
          </span>
        )}
      </div>
      <p className="mt-auto font-display text-base font-bold text-primary">
        {formatPrice(current?.price ?? product.price)}
      </p>
      <p
        className={`mt-2 flex items-center gap-1.5 text-xs font-semibold ${stock ? 'text-success' : 'text-danger'}`}
      >
        <span className="size-2 rounded-full bg-current" aria-hidden="true" />
        <span>{stock ? 'In stock' : 'Out of stock'}</span>
        {stock > 0 && <span>· {stock}</span>}
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        {cart && (
          <button
            type="button"
            className="action min-h-9 flex-1 rounded-lg bg-bright px-2 text-white hover:bg-primary disabled:cursor-not-allowed disabled:bg-control disabled:text-muted"
            aria-label={`Add ${product.title} to cart`}
            disabled={(current?.quantity ?? 0) >= stock}
            onClick={() =>
              cart.dispatch({
                type: 'add',
                product: current ? { ...current, id: product.id } : product,
                quantity: 1,
              })
            }
          >
            <ShoppingCart size={15} aria-hidden="true" />
            Add
          </button>
        )}
        <Link
          {...detail}
          aria-label={`Details for ${product.title}`}
          className="action min-h-9 flex-1 rounded-lg bg-control px-2 hover:bg-line"
        >
          Details
        </Link>
      </div>
    </article>
  )
}
