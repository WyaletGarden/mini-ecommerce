import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Star } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import type { Product } from '@/types/product.types'
import { formatPrice } from '@/utils/format-price'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const location = useLocation()
  const [imageFailed, setImageFailed] = useState(!product.thumbnail)
  const available = product.stock > 0
  const detailState = { from: `${location.pathname}${location.search}` }
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link
        to={`/products/${product.id}`}
        state={detailState}
        aria-label={`View ${product.title}`}
        className="block overflow-hidden bg-slate-50"
      >
        {!imageFailed ? (
          <img
            src={product.thumbnail}
            alt={product.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="aspect-square w-full object-contain p-4 transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div
            className="flex aspect-square items-center justify-center text-sm text-slate-500"
            role="img"
            aria-label={`Image unavailable for ${product.title}`}
          >
            Image unavailable
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="line-clamp-2 min-h-12 text-base font-semibold leading-6 text-slate-900">
          <Link
            className="rounded-sm hover:text-blue-800"
            to={`/products/${product.id}`}
            state={detailState}
          >
            {product.title}
          </Link>
        </h2>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="font-display text-lg font-bold text-blue-700">
            {formatPrice(product.price)}
          </p>
          <span
            role="img"
            className="inline-flex items-center gap-1 text-sm text-slate-700"
            aria-label={`Rating ${product.rating.toFixed(1)} out of 5`}
          >
            <Star aria-hidden="true" className="size-4 fill-amber-400 text-amber-500" />
            {product.rating.toFixed(1)}
          </span>
        </div>
        <div className="mt-3">
          <Badge variant={available ? 'success' : 'neutral'}>
            {available ? 'In stock' : 'Out of stock'}
          </Badge>
        </div>
      </div>
    </article>
  )
}
