import EmptyState from '@/components/ui/EmptyState'
import ProductCard from '@/components/product/ProductCard'
import type { Product } from '@/types/product.types'

interface ProductGridProps {
  products: Product[]
  emptyMessage?: string
  className?: string
}

export default function ProductGrid({
  products,
  emptyMessage = 'There are no products to show yet.',
  className = '',
}: ProductGridProps) {
  if (products.length === 0)
    return <EmptyState title="No products found" description={emptyMessage} />
  return (
    <div
      className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className}`}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
