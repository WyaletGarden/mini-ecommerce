import { useCart } from '@/hooks/useCart'
import { useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react'

import QuantitySelector from '@/components/ui/QuantitySelector'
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
      className="animate-pulse pt-4"
    >
      <span className="sr-only">Loading product details</span>
      <div className="mb-6 h-5 w-36 rounded bg-line" />
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="aspect-square rounded-xl bg-line" />
        <div className="space-y-5 py-2">
          <div className="h-9 w-3/4 rounded bg-line" />
          <div className="h-5 w-1/3 rounded bg-line" />
          <div className="h-28 rounded bg-line" />
          <div className="h-12 w-1/2 rounded bg-line" />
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
      <div className="flex aspect-square items-center justify-center overflow-hidden media-stage rounded-2xl p-3 shadow-card">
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
            className="text-center text-sm text-muted"
          >
            Product image unavailable
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div role="group" aria-label="Product images" className="mt-4 grid grid-cols-4 gap-3">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`Show image ${index + 1} of ${images.length} for ${product.title}`}
              aria-pressed={displayedImage === image}
              onClick={() => setSelectedImage(image)}
              className={`flex aspect-square items-center justify-center overflow-hidden rounded-xl border-2 bg-white p-1 shadow-card transition hover:bg-control ${displayedImage === image ? 'border-primary' : 'border-transparent'}`}
            >
              {!failedImages.has(image) ? (
                <img
                  src={image}
                  alt=""
                  onError={() => markImageFailed(image)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span aria-hidden="true" className="text-xs text-muted">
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
      <nav
        aria-label="Breadcrumb"
        className="flex min-h-11 items-center gap-2 text-xs text-muted sm:gap-4"
      >
        <Link className="back-link shrink-0 text-xs" to={returnTo}>
          <ArrowLeft size={15} aria-hidden="true" />
          Back to products
        </Link>
        <ChevronRight className="shrink-0" size={14} aria-hidden="true" />
        <span aria-current="page" className="truncate font-semibold text-ink">
          {product.title}
        </span>
      </nav>
      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
        <ProductGallery
          key={JSON.stringify([product.thumbnail, ...product.images])}
          product={product}
        />
        <div className="min-w-0 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
              <span className="rounded-md bg-line px-2.5 py-1 text-primary uppercase">
                {product.brand || product.category}
              </span>
              {product.brand && (
                <span className="capitalize">{product.category.replaceAll('-', ' ')}</span>
              )}
              {product.sku && <span>· SKU {product.sku}</span>}
            </div>
            <h1 className="mt-3 font-display text-2xl leading-snug font-bold tracking-tight sm:text-[2rem]">
              {product.title}
            </h1>
            <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-full bg-tint px-3 py-2 text-xs">
              <span
                role="img"
                aria-label={`Rating ${product.rating.toFixed(1)} out of 5`}
                className="flex items-center gap-0.5 text-rating"
              >
                <span className="mr-1 text-sm font-bold">{product.rating.toFixed(1)}</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    aria-hidden="true"
                    size={15}
                    fill={star <= Math.round(product.rating) ? 'currentColor' : 'none'}
                  />
                ))}
              </span>
              {product.reviews && (
                <span className="text-muted">
                  ({product.reviews.length} {product.reviews.length === 1 ? 'review' : 'reviews'})
                </span>
              )}
            </div>
          </div>
          <div className="rounded-2xl bg-tint p-5">
            <p className="font-display text-[2rem] font-bold tracking-tight text-primary sm:text-5xl sm:leading-[3.5rem]">
              {formatPrice(current?.price ?? product.price)}
            </p>
            <div
              className={`mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold ${inStock ? 'text-success' : 'text-danger'}`}
            >
              <span aria-hidden="true" className="size-2.5 rounded-full bg-current" />
              <span>{inStock ? 'In stock' : 'Out of stock'}</span>·<span>{stock} available</span>
            </div>
          </div>
          <div>
            <label className="field-label mb-2 block" htmlFor="product-quantity">
              Quantity
            </label>
            <QuantitySelector
              quantity={availableQuantity}
              maximum={remaining}
              onAdjust={(delta) =>
                setQuantityState((current) => ({
                  stock: remaining,
                  quantity: normalizeProductQuantity(current.quantity + delta, remaining),
                }))
              }
            />
            {current && (
              <p className="mt-2 text-sm text-muted">
                {current.quantity} in cart · {remaining} available to add
              </p>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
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
            >
              <ShoppingCart size={18} aria-hidden="true" />
              Add to Cart
            </Button>
            <Link to="/cart" className="action min-h-12 bg-control px-5 text-primary hover:bg-line">
              View cart <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:pt-4">
            {(
              [
                [Truck, 'Shipping', product.shippingInformation],
                [RotateCcw, 'Returns', product.returnPolicy],
                [ShieldCheck, 'Warranty', product.warrantyInformation],
              ] as const
            ).map(
              ([Icon, label, value]) =>
                value && (
                  <div className="panel flex items-center gap-3 rounded-xl p-3 text-xs" key={label}>
                    <Icon aria-hidden="true" className="shrink-0 text-success" />
                    <div>
                      <p className="font-semibold">{label}</p>
                      <p className="mt-1 text-muted">{value}</p>
                    </div>
                  </div>
                ),
            )}
          </div>
        </div>
      </div>
      <section className="mt-8 -mx-4 bg-tint px-4 py-8 sm:-mx-6 sm:px-6 lg:-mx-8 lg:mt-16 lg:px-8 lg:py-16">
        <h2 className="mb-5 w-fit rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white">
          Product description
        </h2>
        <div className="rounded-3xl bg-canvas p-5 shadow-card sm:p-10">
          <p className="max-w-3xl leading-relaxed whitespace-pre-line text-muted">
            {product.description || 'No description is available for this product.'}
          </p>
          {product.tags?.length ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {[...new Set(product.tags)].map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-control px-3 py-2 text-xs font-semibold capitalize"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </section>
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
        <Link to={returnTo} className="back-link mb-2">
          Back to products
        </Link>
        <div role="alert" className="rounded-2xl bg-amber-50 p-6">
          <h1 id="invalid-product-heading" className="text-xl font-bold font-display text-ink">
            Invalid product ID
          </h1>
          <p className="mt-2 text-muted">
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
          <Link to={returnTo} className="back-link mb-2">
            Back to products
          </Link>
          <div role="status" className="panel p-8 text-center">
            <h1 id="product-not-found-heading" className="text-xl font-bold font-display text-ink">
              Product not found
            </h1>
            <p className="mt-2 text-muted">
              This product may have been removed or the link may be outdated.
            </p>
          </div>
        </section>
      )
    }
    return (
      <section>
        <Link to={returnTo} className="back-link mb-2">
          Back to products
        </Link>
        <ErrorState
          heading="h1"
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
