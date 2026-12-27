import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import ProductCardSkeleton from '@/components/product/ProductCardSkeleton'
import ProductGrid from '@/components/product/ProductGrid'
import ErrorState from '@/components/ui/ErrorState'
import { useCategories } from '@/hooks/useCategories'
import { useProductListing } from '@/hooks/useProductListing'
import { ApiError } from '@/services/api/api-error'
import {
  canonicalProductListingSearch,
  getTotalPages,
  listingOffset,
  parseProductListingState,
  PRODUCT_PAGE_SIZE,
  serializeProductListingState,
} from '@/utils/product-listing-state'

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
      {Array.from({ length: PRODUCT_PAGE_SIZE }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  )
}

export default function ProductListPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = useMemo(
    () => parseProductListingState(new URLSearchParams(location.search)),
    [location.search],
  )
  const categoriesQuery = useCategories()
  const productsQuery = useProductListing(state)
  const selectedCategory = categoriesQuery.data?.find(
    (category) => category.slug === state.category,
  )
  const searchTimer = useRef<number | null>(null)
  const [draftState, setDraftState] = useState({ locationKey: location.key, value: state.q })
  // Discard the previous entry's draft so Back cannot restore a submitted or cleared value.
  if (draftState.locationKey !== location.key) {
    setDraftState({ locationKey: location.key, value: state.q })
  }
  const draft = draftState.value

  const navigateTo = useCallback(
    (next: typeof state, replace = false) => {
      const params = serializeProductListingState(next, new URLSearchParams(location.search))
      const search = params.toString()
      const target = `${location.pathname}${search ? `?${search}` : ''}`
      if (`${location.pathname}${location.search}` !== target) navigate(target, { replace })
    },
    [location.pathname, location.search, navigate],
  )

  useEffect(() => {
    const canonical = canonicalProductListingSearch(location.search)
    if (canonical !== location.search.replace(/^\?/, '')) {
      navigate(
        { pathname: location.pathname, search: canonical ? `?${canonical}` : '' },
        { replace: true },
      )
    }
  }, [location.pathname, location.search, navigate])

  const cancelSearchTimer = useCallback(() => {
    if (searchTimer.current !== null) {
      window.clearTimeout(searchTimer.current)
      searchTimer.current = null
    }
  }, [])

  useEffect(() => cancelSearchTimer, [cancelSearchTimer, location.key])

  useEffect(() => {
    const categories = categoriesQuery.data
    if (!state.category || !categories) return
    if (!categories.some((category) => category.slug === state.category)) {
      navigateTo({ ...state, category: '', page: 1 }, true)
    }
  }, [categoriesQuery.data, state, location.search, navigateTo])

  useEffect(() => {
    const response = productsQuery.data
    if (!response || productsQuery.isFetching) return
    const totalPages = getTotalPages(response.total)
    const lastValidPage = totalPages > 0 ? totalPages : 1
    if (state.page > lastValidPage) navigateTo({ ...state, page: lastValidPage }, true)
  }, [productsQuery.data, productsQuery.isFetching, state, location.search, navigateTo])

  const commit = (next: typeof state, replace = false) => {
    cancelSearchTimer()
    setDraftState({ locationKey: location.key, value: next.q })
    navigateTo(next, replace)
  }
  const changeDraft = (value: string) => {
    setDraftState({ locationKey: location.key, value })
    cancelSearchTimer()
    if (value.trim() === state.q) return
    searchTimer.current = window.setTimeout(() => {
      searchTimer.current = null
      navigateTo({ ...state, q: value.trim(), page: 1 }, true)
    }, 400)
  }
  const applyDraft = () => commit({ ...state, q: draft.trim(), page: 1 })
  const totalPages = productsQuery.data ? getTotalPages(productsQuery.data.total) : 0
  const hasFilters = Boolean(state.q || state.category || state.sort)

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

      <div className="mb-7 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[minmax(15rem,2fr)_minmax(12rem,1fr)_minmax(12rem,1fr)_auto] lg:items-end">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            applyDraft()
          }}
          className="grid grid-cols-1 gap-1.5"
        >
          <label htmlFor="product-search" className="text-sm font-medium text-slate-800">
            Search products
          </label>
          <div className="flex gap-2">
            <input
              id="product-search"
              type="search"
              value={draft}
              onChange={(event) => changeDraft(event.target.value)}
              placeholder="Search the catalog"
              className="min-h-12 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {draft && (
              <button
                type="button"
                onClick={() => commit({ ...state, q: '', page: 1 })}
                className="min-h-12 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </div>
        </form>

        <div className="grid grid-cols-1 gap-1.5">
          <label htmlFor="product-category" className="text-sm font-medium text-slate-800">
            Category
          </label>
          <select
            id="product-category"
            value={state.category}
            onChange={(event) =>
              commit({ ...state, category: event.target.value, q: draft.trim(), page: 1 })
            }
            disabled={categoriesQuery.isPending || categoriesQuery.isError}
            aria-describedby={categoriesQuery.isError ? 'category-error' : undefined}
            className="min-h-12 rounded-lg border border-slate-300 bg-white px-3 text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-100"
          >
            <option value="">All categories</option>
            {state.category && !selectedCategory && (
              <option value={state.category}>
                {categoriesQuery.isPending
                  ? `Loading category: ${state.category}`
                  : categoriesQuery.isError
                    ? `Category unavailable: ${state.category}`
                    : `Unknown category: ${state.category}`}
              </option>
            )}
            {categoriesQuery.data?.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          {categoriesQuery.isError && (
            <div id="category-error" className="text-sm text-red-700">
              <span>Categories could not be loaded. </span>
              <button
                type="button"
                onClick={() => void categoriesQuery.refetch()}
                className="font-semibold underline focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                Retry
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          <label htmlFor="product-sort" className="text-sm font-medium text-slate-800">
            Sort by
          </label>
          <select
            id="product-sort"
            value={state.sort?.order ?? ''}
            onChange={(event) => {
              const value = event.target.value
              commit({
                ...state,
                q: draft.trim(),
                sort: value ? { sortBy: 'price', order: value as 'asc' | 'desc' } : null,
                page: 1,
              })
            }}
            className="min-h-12 rounded-lg border border-slate-300 bg-white px-3 text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            <option value="">Recommended</option>
            <option value="asc">Price: low to high</option>
            <option value="desc">Price: high to low</option>
          </select>
        </div>

        <button
          type="button"
          disabled={!hasFilters && state.page === 1 && !draft}
          onClick={() => commit({ q: '', category: '', sort: null, page: 1 })}
          className="min-h-12 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset filters
        </button>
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
              Updating products…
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
          <p className="mb-4 text-sm text-slate-600" aria-live="polite">
            {productsQuery.data.total} {productsQuery.data.total === 1 ? 'product' : 'products'}{' '}
            found
          </p>
          <ProductGrid products={productsQuery.data.products} />
          {totalPages > 1 && (
            <nav aria-label="Product pages" className="mt-7 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={state.page <= 1 || productsQuery.isFetching}
                onClick={() => commit({ ...state, page: state.page - 1 })}
                className="min-h-11 rounded-lg border border-slate-300 px-4 text-sm font-semibold disabled:opacity-50"
              >
                Previous
              </button>
              <span aria-current="page" className="text-sm text-slate-700">
                Page {state.page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={state.page >= totalPages || productsQuery.isFetching}
                onClick={() => commit({ ...state, page: state.page + 1 })}
                className="min-h-11 rounded-lg border border-slate-300 px-4 text-sm font-semibold disabled:opacity-50"
              >
                Next
              </button>
            </nav>
          )}
          {productsQuery.data.total === 0 && hasFilters && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => commit({ q: '', category: '', sort: null, page: 1 })}
                className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Reset search and filters
              </button>
            </div>
          )}
          <span className="sr-only">
            Showing products starting at {listingOffset(state.page) + 1}
          </span>
        </div>
      )}
    </section>
  )
}
