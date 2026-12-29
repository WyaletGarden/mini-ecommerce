import { Search, SlidersHorizontal, X } from 'lucide-react'
import CatalogHero from '@/components/product/CatalogHero'
import Pagination from '@/components/product/Pagination'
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
    <div role="group" aria-label="Loading products" aria-busy="true" className="product-grid">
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
  const catalog = useRef<HTMLDivElement>(null)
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

  const categories = categoriesQuery.data ?? []
  const chooseCategory = (category: string) =>
    commit({ ...state, category, q: draft.trim(), page: 1 })
  const reset = () => commit({ q: '', category: '', sort: null, page: 1 })
  const shortcuts = categories.slice(0, 6)
  if (selectedCategory && !shortcuts.includes(selectedCategory)) shortcuts.push(selectedCategory)

  return (
    <section aria-labelledby="products-heading">
      <CatalogHero />
      <div
        id="catalog"
        ref={catalog}
        tabIndex={-1}
        className="mt-6 space-y-5 focus:outline-none lg:mt-10 lg:space-y-10"
      >
        <h2 id="products-heading" className="sr-only">
          Products
        </h2>
        {categories.length > 0 && (
          <div
            role="group"
            aria-label="Quick categories"
            className="flex gap-2 overflow-x-auto p-1 pb-2"
          >
            {[{ slug: '', name: 'All products' }, ...shortcuts].map(({ slug, name }) => (
              <button
                key={slug}
                type="button"
                disabled={categoriesQuery.isError}
                aria-pressed={state.category === slug}
                onClick={() => chooseCategory(slug)}
                className="shrink-0 rounded-full bg-tint px-4 py-2.5 text-xs font-medium text-muted transition hover:bg-line disabled:opacity-50 aria-pressed:bg-ink aria-pressed:font-semibold aria-pressed:text-white"
              >
                {name}
              </button>
            ))}
          </div>
        )}
        <div className="grid items-start gap-4 lg:grid-cols-12 lg:gap-6">
          <aside aria-label="Product filters" className="panel p-4 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display font-bold">
                <SlidersHorizontal size={20} className="text-primary" aria-hidden="true" />
                Filters
              </h3>
              <button
                type="button"
                disabled={!hasFilters && state.page === 1 && !draft}
                onClick={reset}
                className="min-h-8 text-xs font-semibold text-primary hover:underline disabled:opacity-50"
              >
                Reset filters
              </button>
            </div>
            <div className="mt-2 grid min-w-0 gap-2 lg:mt-5">
              <label className="field-label" htmlFor="product-category">
                Category
              </label>
              <select
                id="product-category"
                value={state.category}
                onChange={(event) => chooseCategory(event.target.value)}
                disabled={categoriesQuery.isPending || categoriesQuery.isError}
                aria-describedby={categoriesQuery.isError ? 'category-error' : undefined}
                className="field"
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
                <div id="category-error" className="text-sm text-danger">
                  <span>Categories could not be loaded. </span>
                  <button
                    type="button"
                    onClick={() => void categoriesQuery.refetch()}
                    className="font-semibold underline "
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>

            {categories.length > 0 && !categoriesQuery.isError && (
              <fieldset className="mt-5 hidden border-t border-control pt-4 lg:block">
                <legend className="sr-only">Browse categories</legend>
                {categories.map(({ slug, name }) => (
                  <label
                    key={slug}
                    className="flex min-h-8 cursor-pointer items-center gap-2 rounded-lg px-1 text-[13px] text-muted hover:bg-tint has-checked:font-semibold has-checked:text-primary"
                  >
                    <input
                      type="radio"
                      name="category"
                      className="size-4 shrink-0 accent-primary"
                      checked={state.category === slug}
                      onChange={() => chooseCategory(slug)}
                    />
                    {name}
                  </label>
                ))}
              </fieldset>
            )}
          </aside>
          <div className="min-w-0 space-y-4 lg:col-span-9">
            <div className="panel flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center lg:min-h-[78px]">
              <form
                role="search"
                className="flex min-w-0 items-center gap-2 rounded-xl bg-tint px-3 text-muted focus-within:ring-2 focus-within:ring-bright sm:max-w-md sm:flex-1"
                onSubmit={(event) => {
                  event.preventDefault()
                  applyDraft()
                }}
              >
                <label htmlFor="product-search" className="sr-only">
                  Search products
                </label>
                <Search size={18} aria-hidden="true" />
                <input
                  id="product-search"
                  type="search"
                  value={draft}
                  onChange={(event) => changeDraft(event.target.value)}
                  placeholder="Search products"
                  className="min-h-11 min-w-0 flex-1 bg-transparent text-ink placeholder:text-muted focus:outline-none sm:min-h-10 sm:text-sm [&::-webkit-search-cancel-button]:hidden"
                />
                {draft && (
                  <button
                    type="button"
                    onClick={() => commit({ ...state, q: '', page: 1 })}
                    aria-label="Clear search"
                    className="grid size-9 place-items-center rounded-lg hover:bg-line"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </form>
              <div className="flex min-w-0 items-center gap-3">
                <label className="shrink-0 text-xs font-semibold text-muted" htmlFor="product-sort">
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
                  className="field min-h-10 text-sm sm:w-48"
                >
                  <option value="">Recommended</option>
                  <option value="asc">Price: low to high</option>
                  <option value="desc">Price: high to low</option>
                </select>
              </div>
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
                  <p role="status" className="mb-4 text-sm text-muted">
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
                <p className="mb-4 text-xs text-muted" aria-live="polite">
                  {productsQuery.data.total}{' '}
                  {productsQuery.data.total === 1 ? 'product' : 'products'} found
                </p>
                <ProductGrid products={productsQuery.data.products} />

                {totalPages > 1 && (
                  <Pagination
                    page={state.page}
                    total={totalPages}
                    busy={productsQuery.isFetching}
                    onPage={(page) => {
                      commit({ ...state, page })
                      catalog.current?.focus({ preventScroll: true })
                      catalog.current?.scrollIntoView?.()
                    }}
                  />
                )}
                {productsQuery.data.total === 0 && hasFilters && (
                  <div className="mt-4 text-center">
                    <button type="button" onClick={reset} className="primary-link">
                      Reset search and filters
                    </button>
                  </div>
                )}
                <span className="sr-only">
                  Showing products starting at {listingOffset(state.page) + 1}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
