import { useCart } from '@/hooks/useCart'
import { useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, Minus, Plus, Star } from 'lucide-react'

import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import ErrorState from '@/components/ui/ErrorState'
import { useProduct } from '@/hooks/useProduct'
import { isNotFoundError } from '@/services/api/api-error'
import { formatPrice } from '@/utils/format-price'
import { getProductImages, normalizeProductQuantity, parseProductId } from '@/utils/product-detail'

function ProductDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading product details"
      aria-busy="true"
      className="animate-pulse"
    >
      <span className="sr-only">Loading product details</span>
      <div className="mb-6 h-5 w-36 rounded bg-slate-200" />
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="aspect-square rounded-xl bg-slate-200" />
        <div className="space-y-5 py-2">
          <div className="h-9 w-3/4 rounded bg-slate-200" />
          <div className="h-5 w-1/3 rounded bg-slate-200" />
          <div className="h-28 rounded bg-slate-200" />
          <div className="h-12 w-1/2 rounded bg-slate-200" />
        </div>
      </div>
    </div>
  )
}

type ProductDetailsProduct = NonNullable<ReturnType<typeof useProduct>['data']>

function ProductGallery({ product }: { product: ProductDetailsProduct }) {
  const images = useMemo(
    () => getProductImages(product.thumbnail, product.images),
    [product.images, product.thumbnail],
  )
  const [selectedImage, setSelectedImage] = useState(images[0] ?? '')
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set())
  const displayedImage = images.includes(selectedImage) ? selectedImage : (images[0] ?? '')

  const markImageFailed = (src: string) => {
    setFailedImages((current) => new Set(current).add(src))
  }

  return (
    <div className="min-w-0">
      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-8">
        {displayedImage && !failedImages.has(displayedImage) ? (
          <img
            key={displayedImage}
            src={displayedImage}
            alt={product.title}
            onError={() => markImageFailed(displayedImage)}
            className="h-full w-full object-contain"
          />
        ) : (
          <div
            role="img"
            aria-label={`Image unavailable for ${product.title}`}
            className="text-center text-sm text-slate-600"
          >
            Product image unavailable
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div role="group" aria-label="Product images" className="mt-3 flex flex-wrap gap-3">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`Show image ${index + 1} of ${images.length} for ${product.title}`}
              aria-pressed={displayedImage === image}
              onClick={() => setSelectedImage(image)}
              className={`flex size-16 items-center justify-center overflow-hidden rounded-lg border bg-white p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${displayedImage === image ? 'border-blue-700 ring-2 ring-blue-200' : 'border-slate-300'}`}
            >
              {!failedImages.has(image) ? (
                <img
                  src={image}
                  alt=""
                  onError={() => markImageFailed(image)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span aria-hidden="true" className="text-xs text-slate-500">
                  Unavailable
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function ProductDetails({
  product,
  returnTo,
}: {
  product: ProductDetailsProduct
  returnTo: string
}) {
  const { items, dispatch } = useCart()
  const current = items.find((item) => item.productId === product.id)
  const stock = current?.stock ?? product.stock
  const remaining = Math.max(0, stock - (current?.quantity ?? 0))
  const inStock = stock > 0
  const [quantityState, setQuantityState] = useState(() => ({
    stock: remaining,
    quantity: remaining > 0 ? 1 : 0,
  }))

  if (quantityState.stock !== remaining) {
    setQuantityState({
      stock: remaining,
      quantity: normalizeProductQuantity(quantityState.quantity, remaining),
    })
  }

  const availableQuantity = normalizeProductQuantity(quantityState.quantity, remaining)

  return (
    <>
      <Link
        to={returnTo}
        className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-sm text-sm font-semibold text-blue-800 hover:text-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to products
      </Link>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery
          key={JSON.stringify([product.thumbnail, ...product.images])}
          product={product}
        />

        <div className="min-w-0">
          <p className="text-sm font-semibold capitalize text-blue-800">{product.category}</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            {product.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <span
              role="img"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700"
              aria-label={`Rating ${product.rating.toFixed(1)} out of 5`}
            >
              <Star aria-hidden="true" className="size-5 fill-amber-400 text-amber-500" />
              {product.rating.toFixed(1)} / 5
            </span>
            <Badge variant={inStock ? 'success' : 'neutral'}>
              {inStock ? 'In stock' : 'Out of stock'}
            </Badge>
            <span className="text-sm text-slate-700">{stock} available</span>
          </div>
          <p className="mt-6 font-display text-3xl font-bold text-blue-700">
            {formatPrice(current?.price ?? product.price)}
          </p>
          <p className="mt-5 whitespace-pre-line leading-7 text-slate-700">
            {product.description || 'No description is available for this product.'}
          </p>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <label
              className="block text-sm font-semibold text-slate-900"
              htmlFor="product-quantity"
            >
              Quantity
            </label>
            <div className="mt-2 flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                aria-label="Decrease quantity"
                disabled={!inStock || availableQuantity <= 1}
                onClick={() =>
                  setQuantityState((current) => ({
                    stock: remaining,
                    quantity: normalizeProductQuantity(current.quantity - 1, remaining),
                  }))
                }
              >
                <Minus aria-hidden="true" className="size-4" />
              </Button>
              <output
                id="product-quantity"
                aria-label="Quantity"
                aria-live="polite"
                className="min-w-8 text-center font-semibold text-slate-900"
              >
                {availableQuantity}
              </output>
              <Button
                variant="outline"
                size="sm"
                aria-label="Increase quantity"
                disabled={!inStock || availableQuantity >= remaining}
                onClick={() =>
                  setQuantityState((current) => ({
                    stock: remaining,
                    quantity: normalizeProductQuantity(current.quantity + 1, remaining),
                  }))
                }
              >
                <Plus aria-hidden="true" className="size-4" />
              </Button>
            </div>
            <Button
              size="lg"
              disabled={availableQuantity < 1 || availableQuantity > remaining}
              onClick={() =>
                dispatch({
                  type: 'add',
                  product: current ? { ...current, id: product.id } : product,
                  quantity: availableQuantity,
                })
              }
              className="mt-5 w-full"
            >
              Add to Cart
            </Button>
            {current && (
              <p className="mt-2 text-sm text-slate-600">
                {current.quantity} in cart · {remaining} available to add
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const returnTo = getListingReturnTo(location.state)
  const productId = parseProductId(id)
  const productQuery = useProduct(productId ?? 0)

  if (productId === null) {
    return (
      <section aria-labelledby="invalid-product-heading">
        <Link
          to={returnTo}
          className="mb-6 inline-flex min-h-10 items-center gap-2 font-semibold text-blue-800 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          Back to products
        </Link>
        <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <h1 id="invalid-product-heading" className="text-xl font-bold text-slate-950">
            Invalid product ID
          </h1>
          <p className="mt-2 text-slate-700">
            The product address is not valid. Check the link or return to the product listing.
          </p>
        </div>
      </section>
    )
  }

  if (productQuery.isPending) return <ProductDetailSkeleton />

  if (productQuery.isError && !productQuery.data) {
    if (isNotFoundError(productQuery.error)) {
      return (
        <section aria-labelledby="product-not-found-heading">
          <Link
            to={returnTo}
            className="mb-6 inline-flex min-h-10 items-center gap-2 font-semibold text-blue-800 focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            Back to products
          </Link>
          <div
            role="status"
            className="rounded-xl border border-slate-200 bg-white p-8 text-center"
          >
            <h1 id="product-not-found-heading" className="text-xl font-bold text-slate-950">
              Product not found
            </h1>
            <p className="mt-2 text-slate-700">
              This product may have been removed or the link may be outdated.
            </p>
          </div>
        </section>
      )
    }
    return (
      <section>
        <Link
          to={returnTo}
          className="mb-6 inline-flex min-h-10 items-center gap-2 font-semibold text-blue-800 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          Back to products
        </Link>
        <ErrorState
          title="Product details could not be loaded"
          message="Check your connection and try again. If the problem continues, return to the product listing."
          onRetry={() => void productQuery.refetch()}
          isRetrying={productQuery.isFetching}
        />
      </section>
    )
  }

  if (!productQuery.data || productQuery.data.id !== productId) return <ProductDetailSkeleton />

  return (
    <section aria-label="Product details" aria-busy={productQuery.isFetching}>
      {productQuery.isRefetchError && (
        <ErrorState
          className="mb-5"
          title="Product details could not be refreshed"
          message="Showing the product information already loaded. Try again to refresh it."
          onRetry={() => void productQuery.refetch()}
          isRetrying={productQuery.isFetching}
        />
      )}
      <ProductDetails key={productId} product={productQuery.data} returnTo={returnTo} />
    </section>
  )
}

function getListingReturnTo(state: unknown): string {
  if (typeof state !== 'object' || state === null || !('from' in state)) return '/products'
  const from = state.from
  return typeof from === 'string' && /^\/products(?:\?.*)?$/.test(from) ? from : '/products'
}
