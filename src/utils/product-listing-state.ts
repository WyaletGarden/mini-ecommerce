export const PRODUCT_PAGE_SIZE = 12
export const MAX_PRODUCT_PAGE = Math.floor(Number.MAX_SAFE_INTEGER / PRODUCT_PAGE_SIZE) + 1

export type ProductSort = { sortBy: 'price'; order: 'asc' | 'desc' } | null

export interface ProductListingState {
  q: string
  category: string
  sort: ProductSort
  page: number
}

export const DEFAULT_PRODUCT_LISTING_STATE: ProductListingState = {
  q: '',
  category: '',
  sort: null,
  page: 1,
}

function parsePage(value: string | null): number {
  if (!value || !/^[1-9]\d*$/.test(value)) return 1
  const page = Number(value)
  return Number.isSafeInteger(page) && page <= MAX_PRODUCT_PAGE ? page : 1
}

function parseCategory(value: string | null): string {
  const category = value?.trim() ?? ''
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category) ? category : ''
}

export function parseProductListingState(params: URLSearchParams): ProductListingState {
  const q = params.get('q')?.trim() ?? ''
  const category = parseCategory(params.get('category'))
  const sortBy = params.get('sortBy')
  const order = params.get('order')
  const sort: ProductSort =
    sortBy === 'price' && (order === 'asc' || order === 'desc') ? { sortBy, order } : null

  return { q, category, sort, page: parsePage(params.get('page')) }
}

export function serializeProductListingState(
  state: ProductListingState,
  base = new URLSearchParams(),
): URLSearchParams {
  const params = new URLSearchParams(base)
  for (const key of ['q', 'category', 'sortBy', 'order', 'page']) params.delete(key)

  const q = state.q.trim()
  if (q) params.set('q', q)
  if (state.category) params.set('category', state.category)
  if (state.sort) {
    params.set('sortBy', state.sort.sortBy)
    params.set('order', state.sort.order)
  }
  if (state.page > 1) params.set('page', String(state.page))
  return params
}

export function canonicalProductListingSearch(search: string): string {
  const current = new URLSearchParams(search)
  const normalized = serializeProductListingState(parseProductListingState(current), current)
  return normalized.toString()
}

export function listingOffset(page: number): number {
  return (page - 1) * PRODUCT_PAGE_SIZE
}

export function getTotalPages(total: number): number {
  return Math.ceil(total / PRODUCT_PAGE_SIZE)
}
