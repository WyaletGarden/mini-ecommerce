import ProductCardSkeleton from '@/components/product/ProductCardSkeleton'
import ProductGrid from '@/components/product/ProductGrid'
import ErrorState from '@/components/ui/ErrorState'
import { DEFAULT_PRODUCT_LIMIT, DEFAULT_PRODUCT_SKIP } from '@/utils/product-query-params'
import { ApiError } from '@/services/api/api-error'
import { useProducts } from '@/hooks/useProducts'

const listingParams = {
  limit: DEFAULT_PRODUCT_LIMIT,
  skip: DEFAULT_PRODUCT_SKIP,
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message

  return "We couldn't load products. Please try again."
}

function ProductListSkeleton() {
  return (
    <div
      role="group"
      aria-label="Loading products"
      aria-busy="true"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: DEFAULT_PRODUCT_LIMIT }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  )
}

export default function ProductListPage() {
  const productsQuery = useProducts(listingParams)

  return (
    <section aria-labelledby="products-heading">
      <div className="mb-8 max-w-2xl">
        <p className="mb-2 text-sm font-semibold tracking-wide text-blue-800">NovaStore</p>
        <h1
          id="products-heading"
          className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
        >
          Products
        </h1>
        <p className="mt-3 text-slate-600">Browse products from our catalog.</p>
      </div>

      {productsQuery.isPending && <ProductListSkeleton />}

      {productsQuery.isError && !productsQuery.data && (
        <ErrorState
          title="Products could not be loaded"
          message={getErrorMessage(productsQuery.error)}
          onRetry={() => void productsQuery.refetch()}
          isRetrying={productsQuery.isFetching}
        />
      )}

      {productsQuery.data && (
        <div aria-busy={productsQuery.isFetching}>
          {productsQuery.isFetching && (
            <p role="status" className="mb-4 text-sm text-slate-600">
              Refreshing products…
            </p>
          )}
          {productsQuery.isRefetchError && (
            <ErrorState
              className="mb-5"
              title="Products could not be refreshed"
              message={`Showing the products already loaded. ${getErrorMessage(productsQuery.error)}`}
              onRetry={() => void productsQuery.refetch()}
              isRetrying={productsQuery.isFetching}
            />
          )}
          <ProductGrid products={productsQuery.data.products} />
        </div>
      )}
    </section>
  )
}
