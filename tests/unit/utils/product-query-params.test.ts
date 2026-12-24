import { describe, expect, it } from 'vitest'

import { normalizeProductCollectionParams } from '@/utils/product-query-params'

describe('normalizeProductCollectionParams', () => {
  it('uses default pagination parameters', () => {
    expect(normalizeProductCollectionParams()).toEqual({
      limit: 12,
      skip: 0,
    })
  })

  it('preserves explicit pagination parameters', () => {
    expect(
      normalizeProductCollectionParams({
        limit: 24,
        skip: 48,
      }),
    ).toEqual({
      limit: 24,
      skip: 48,
    })
  })

  it('preserves a limit of zero', () => {
    expect(
      normalizeProductCollectionParams({
        limit: 0,
      }),
    ).toEqual({
      limit: 0,
      skip: 0,
    })
  })

  it('defaults an undefined limit', () => {
    expect(
      normalizeProductCollectionParams({
        skip: 12,
      }),
    ).toEqual({
      limit: 12,
      skip: 12,
    })
  })

  it('defaults an undefined skip', () => {
    expect(
      normalizeProductCollectionParams({
        limit: 24,
      }),
    ).toEqual({
      limit: 24,
      skip: 0,
    })
  })

  it('defaults sorting order to ascending', () => {
    expect(
      normalizeProductCollectionParams({
        sortBy: 'price',
      }),
    ).toEqual({
      limit: 12,
      skip: 0,
      sortBy: 'price',
      order: 'asc',
    })
  })

  it('preserves descending sorting order', () => {
    expect(
      normalizeProductCollectionParams({
        sortBy: 'price',
        order: 'desc',
      }),
    ).toEqual({
      limit: 12,
      skip: 0,
      sortBy: 'price',
      order: 'desc',
    })
  })

  it('ignores order without sortBy', () => {
    expect(
      normalizeProductCollectionParams({
        order: 'desc',
      }),
    ).toEqual({
      limit: 12,
      skip: 0,
    })
  })

  it('does not mutate the input parameters', () => {
    const params = Object.freeze({
      limit: 24,
      sortBy: 'price' as const,
    })

    normalizeProductCollectionParams(params)

    expect(params).toEqual({
      limit: 24,
      sortBy: 'price',
    })
  })

  it('produces equivalent output for equivalent parameters', () => {
    expect(normalizeProductCollectionParams()).toEqual(
      normalizeProductCollectionParams({
        limit: 12,
        skip: 0,
      }),
    )
  })
})
