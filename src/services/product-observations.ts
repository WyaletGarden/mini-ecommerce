import type { Query, QueryClient, QueryKey } from '@tanstack/react-query'
import type { Dispatch } from 'react'
import { productKeys } from '@/constants/query-keys'
import { productSchema, productsResponseSchema } from '@/schemas/product.schema'
import type { CartAction, CartProduct } from '@/utils/cart'

function readProducts(query: Query) {
  const [, kind, id] = query.queryKey
  if (kind === 'detail') {
    const result = productSchema.safeParse(query.state.data)
    return result.success && result.data.id === id ? [result.data] : []
  }
  const result = productsResponseSchema.safeParse(query.state.data)
  return result.success ? result.data.products : []
}

function priceSorted(query: Query) {
  const params = query.queryKey.at(-1)
  if (!params || typeof params !== 'object') return false
  const sort = 'sort' in params ? params.sort : params
  return !!sort && typeof sort === 'object' && 'sortBy' in sort && sort.sortBy === 'price'
}

// One tracker per mounted store. A request's start order survives retries. Only
// a successful read advances an ID, never rendering, restoring or writing a cache.
export function createProductObservations(
  client: QueryClient | undefined,
  dispatch: Dispatch<CartAction>,
) {
  let sequence = 0
  let lastPriceChange = 0
  const starts = new WeakMap<Query, number>()
  const cachedIds = new WeakMap<Query, number[]>()
  const candidates = new WeakMap<Query, CartProduct[]>()
  const versions = new Map<number, number>()
  let known = new Map<number, CartProduct>()

  function publish(products: CartProduct[], order: number, source?: Query) {
    const updates: CartProduct[] = []
    let priceChanged = false
    // An older page may omit an item that should have moved onto it.
    let obsoletePrice = order < lastPriceChange
    for (const { id, price, stock, title, thumbnail } of products) {
      const previous = known.get(id)
      if (order < (versions.get(id) ?? 0)) {
        if (previous && previous.price !== price) obsoletePrice = true
        continue
      }
      versions.set(id, order)
      if (previous && previous.price !== price) priceChanged = true
      if (
        previous?.price === price &&
        previous.stock === stock &&
        previous.title === title &&
        previous.thumbnail === thumbnail
      )
        continue
      updates.push({ id, price, stock, title, thumbnail })
    }
    if (updates.length) {
      known = new Map(known)
      for (const product of updates) known.set(product.id, product)
      dispatch({ type: 'reconcile', products: updates, known })
    }

    // A price change can move an item between pages, even pages that don't
    // contain it yet. Let the original sorted queries recompute membership.
    if (priceChanged) lastPriceChange = Math.max(lastPriceChange, order)
    if (priceChanged || (obsoletePrice && source && priceSorted(source))) {
      void client?.invalidateQueries({
        queryKey: productKeys.all,
        predicate: (query) =>
          priceSorted(query) && (query === source ? obsoletePrice : priceChanged),
      })
    }
  }

  function subscribe() {
    if (!client) return
    const cache = client.getQueryCache()
    return cache.subscribe((event) => {
      const { query } = event
      if (query.queryKey[0] !== productKeys.all[0]) return
      if (event.type === 'removed') {
        // Retain observations while another view could still surface an older
        // copy. Cart lines keep their own reconciled snapshot after eviction.
        const remaining = cache.findAll({ queryKey: productKeys.all })
        if (remaining.some((q) => q.state.fetchStatus !== 'idle')) return
        const retained = new Set(remaining.flatMap((q) => cachedIds.get(q) ?? []))
        if ([...known.keys()].every((id) => retained.has(id))) return
        known = new Map([...known].filter(([id]) => retained.has(id)))
        for (const id of versions.keys()) if (!known.has(id)) versions.delete(id)
        dispatch({ type: 'reconcile', products: [], known })
        return
      }
      if (event.type !== 'updated') return
      if (event.action.type === 'fetch') {
        starts.set(query, ++sequence)
        candidates.delete(query)
      }
      if (event.action.type !== 'success') return
      const products = readProducts(query)
      cachedIds.set(
        query,
        products.map((p) => p.id),
      )
      const order = starts.get(query)
      if (event.action.manual || order === undefined) {
        // A seeded cache can hydrate a restored line only before a real read.
        const seeds = products.filter((p) => !known.has(p.id))
        if (seeds.length) dispatch({ type: 'reconcile', products: seeds })
        return
      }
      publish(candidates.get(query) ?? products, order, query)
      candidates.delete(query)
    })
  }

  // Keep full search candidates only until the matching query succeeds.
  // Its public data remains the filtered, ordered page.
  function collectCandidates(queryKey: QueryKey) {
    const query = client?.getQueryCache().find({ queryKey })
    const order = query && starts.get(query)
    return (products: CartProduct[]) => {
      if (query && order === starts.get(query)) candidates.set(query, products)
    }
  }

  function beginCheckoutCheck() {
    const order = ++sequence
    // The checkout hook only commits this batch after checking cart identity.
    return (products: CartProduct[]) => publish(products, order)
  }

  return { subscribe, beginCheckoutCheck, collectCandidates }
}
