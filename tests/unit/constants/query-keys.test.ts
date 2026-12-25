import { QueryClient } from '@tanstack/react-query'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { categoryKeys, productKeys } from '@/constants/query-keys'
import type { ProductListingState } from '@/utils/product-listing-state'

describe('Product Query Keys', () => {
  it('isolates every normalized listing state', () => {
    const base: ProductListingState = { q: '', category: '', sort: null, page: 1 }
    expect(productKeys.listing(base)).not.toEqual(productKeys.listing({ ...base, q: 'phone' }))
    expect(productKeys.listing(base)).not.toEqual(
      productKeys.listing({ ...base, category: 'audio' }),
    )
    expect(productKeys.listing(base)).not.toEqual(
      productKeys.listing({ ...base, sort: { sortBy: 'price', order: 'asc' } }),
    )
    expect(productKeys.listing(base)).not.toEqual(productKeys.listing({ ...base, page: 2 }))
  })

  it('creates the product root key', () => {
    expect(productKeys.all).toEqual(['products'])
  })

  it('creates the product lists parent key', () => {
    expect(productKeys.lists()).toEqual(['products', 'list'])
  })

  it('creates a default product list key', () => {
    expect(productKeys.list()).toEqual([
      'products',
      'list',
      {
        limit: 12,
        skip: 0,
      },
    ])
  })

  it('includes pagination parameters', () => {
    expect(
      productKeys.list({
        limit: 24,
        skip: 48,
      }),
    ).toEqual([
      'products',
      'list',
      {
        limit: 24,
        skip: 48,
      },
    ])
  })

  it('creates equivalent keys for default parameters', () => {
    expect(productKeys.list()).toEqual(
      productKeys.list({
        limit: 12,
        skip: 0,
      }),
    )
  })

  it('creates different keys for different pages', () => {
    expect(productKeys.list({ skip: 0 })).not.toEqual(productKeys.list({ skip: 12 }))
  })

  it('creates different keys for different page sizes', () => {
    expect(productKeys.list({ limit: 12 })).not.toEqual(productKeys.list({ limit: 24 }))
  })

  it('creates equivalent keys for default sorting order', () => {
    expect(
      productKeys.list({
        sortBy: 'price',
      }),
    ).toEqual(
      productKeys.list({
        sortBy: 'price',
        order: 'asc',
      }),
    )
  })

  it('creates different keys for different sorting orders', () => {
    expect(
      productKeys.list({
        sortBy: 'price',
        order: 'asc',
      }),
    ).not.toEqual(
      productKeys.list({
        sortBy: 'price',
        order: 'desc',
      }),
    )
  })

  it('creates the product details parent key', () => {
    expect(productKeys.details()).toEqual(['products', 'detail'])
  })

  it('creates a product detail key', () => {
    expect(productKeys.detail(1)).toEqual(['products', 'detail', 1])
  })

  it('creates different keys for different product IDs', () => {
    expect(productKeys.detail(1)).not.toEqual(productKeys.detail(2))
  })

  it('creates the product searches parent key', () => {
    expect(productKeys.searches()).toEqual(['products', 'search'])
  })

  it('creates a product search key', () => {
    expect(productKeys.search('phone')).toEqual([
      'products',
      'search',
      'phone',
      {
        limit: 12,
        skip: 0,
      },
    ])
  })

  it('normalizes search keyword whitespace', () => {
    expect(productKeys.search(' phone ')).toEqual(productKeys.search('phone'))
  })

  it('creates different keys for different search keywords', () => {
    expect(productKeys.search('phone')).not.toEqual(productKeys.search('laptop'))
  })

  it('creates the category products parent key', () => {
    expect(productKeys.byCategories()).toEqual(['products', 'category'])
  })

  it('creates a normalized category products key', () => {
    expect(productKeys.byCategory(' smartphones ')).toEqual([
      'products',
      'category',
      'smartphones',
      {
        limit: 12,
        skip: 0,
      },
    ])
  })
})

describe('Category Query Keys', () => {
  it('creates the category root key', () => {
    expect(categoryKeys.all).toEqual(['categories'])
  })

  it('creates the category list key', () => {
    expect(categoryKeys.list()).toEqual(['categories', 'list'])
  })
})

describe('Query Key cache behavior', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          gcTime: Infinity,
        },
      },
    })
  })

  afterEach(() => {
    queryClient.clear()
  })

  it('shares cache for equivalent normalized keys', () => {
    queryClient.setQueryData(productKeys.list(), ['cached products'])

    expect(
      queryClient.getQueryData(
        productKeys.list({
          limit: 12,
          skip: 0,
        }),
      ),
    ).toEqual(['cached products'])

    expect(queryClient.getQueryCache().getAll()).toHaveLength(1)
  })

  it('isolates cache for different product pages', () => {
    const pageOne = productKeys.list({
      skip: 0,
    })

    const pageTwo = productKeys.list({
      skip: 12,
    })

    queryClient.setQueryData(pageOne, ['page one'])
    queryClient.setQueryData(pageTwo, ['page two'])

    expect(queryClient.getQueryData(pageOne)).toEqual(['page one'])

    expect(queryClient.getQueryData(pageTwo)).toEqual(['page two'])

    expect(queryClient.getQueryCache().getAll()).toHaveLength(2)
  })

  it('isolates different query resources', () => {
    const keys = [
      productKeys.list(),
      productKeys.detail(1),
      productKeys.search('phone'),
      productKeys.byCategory('smartphones'),
      categoryKeys.list(),
    ]

    keys.forEach((key, index) => {
      queryClient.setQueryData(key, index)
    })

    keys.forEach((key, index) => {
      expect(queryClient.getQueryData(key)).toBe(index)
    })

    expect(queryClient.getQueryCache().getAll()).toHaveLength(5)
  })

  it('invalidates all product queries by root key', async () => {
    const listKey = productKeys.list()
    const detailKey = productKeys.detail(1)
    const categoryKey = categoryKeys.list()

    queryClient.setQueryData(listKey, ['products'])
    queryClient.setQueryData(detailKey, { id: 1 })
    queryClient.setQueryData(categoryKey, ['categories'])

    await queryClient.invalidateQueries({
      queryKey: productKeys.all,
      refetchType: 'none',
    })

    expect(queryClient.getQueryState(listKey)?.isInvalidated).toBe(true)

    expect(queryClient.getQueryState(detailKey)?.isInvalidated).toBe(true)

    expect(queryClient.getQueryState(categoryKey)?.isInvalidated).toBe(false)
  })

  it('supports exact product detail invalidation', async () => {
    const firstKey = productKeys.detail(1)
    const secondKey = productKeys.detail(2)

    queryClient.setQueryData(firstKey, { id: 1 })
    queryClient.setQueryData(secondKey, { id: 2 })

    await queryClient.invalidateQueries({
      queryKey: firstKey,
      exact: true,
      refetchType: 'none',
    })

    expect(queryClient.getQueryState(firstKey)?.isInvalidated).toBe(true)

    expect(queryClient.getQueryState(secondKey)?.isInvalidated).toBe(false)
  })
})
