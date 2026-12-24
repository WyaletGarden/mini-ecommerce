import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import type { Product } from '@/types/product.types'
import { formatPrice } from '@/utils/format-price'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(!product.thumbnail)
  const available = product.stock > 0
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link
        to={`/products/${product.id}`}
        aria-label={`View ${product.title}`}
        className="block overflow-hidden bg-stone-100"
      >
        {!imageFailed ? (
          <img
            src={product.thumbnail}
            alt={product.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div
            className="flex aspect-[4/3] items-center justify-center text-sm text-stone-500"
            role="img"
            aria-label={`Image unavailable for ${product.title}`}
          >
            Image unavailable
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="line-clamp-2 min-h-12 text-base font-semibold leading-6 text-stone-900">
          <Link className="rounded-sm hover:text-teal-800" to={`/products/${product.id}`}>
            {product.title}
          </Link>
        </h2>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-lg font-bold text-stone-950">{formatPrice(product.price)}</p>
          <span
            className="inline-flex items-center gap-1 text-sm text-stone-700"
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
