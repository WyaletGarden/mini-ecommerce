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
    <div className={`product-grid ${className}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
