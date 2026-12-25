import { describe, expect, it } from 'vitest'

import {
  canonicalProductListingSearch,
  getTotalPages,
  listingOffset,
  parseProductListingState,
  serializeProductListingState,
} from '@/utils/product-listing-state'

describe('product listing URL state', () => {
  it('uses defaults and retains unrelated parameters without applying them', () => {
    expect(parseProductListingState(new URLSearchParams('utm_source=mail'))).toEqual({
      q: '',
      category: '',
      sort: null,
      page: 1,
    })
    expect(canonicalProductListingSearch('?utm_source=mail')).toBe('utm_source=mail')
  })

  it('trims search and round trips encoded Unicode and special characters', () => {
    const state = parseProductListingState(
      new URLSearchParams(
        'q=%20c%C3%A0%20ph%C3%AA%20%26%20tea%20&category=home-goods&sortBy=price&order=desc&page=4',
      ),
    )
    expect(state).toEqual({
      q: 'cà phê & tea',
      category: 'home-goods',
      sort: { sortBy: 'price', order: 'desc' },
      page: 4,
    })
    expect(parseProductListingState(serializeProductListingState(state))).toEqual(state)
  })

  it.each(['', '0', '-2', '1.5', 'NaN', '9007199254740991'])(
    'normalizes invalid page %s',
    (page) => {
      expect(parseProductListingState(new URLSearchParams(`page=${page}`)).page).toBe(1)
    },
  )

  it('drops malformed categories and incomplete or unsupported sort pairs', () => {
    for (const search of [
      'category=bad%20slug',
      'sortBy=price',
      'sortBy=title&order=asc',
      'sortBy=price&order=sideways',
    ]) {
      expect(parseProductListingState(new URLSearchParams(search))).toMatchObject({
        category: '',
        sort: null,
      })
    }
  })

  it('canonicalizes duplicate and default parameters idempotently', () => {
    const once = canonicalProductListingSearch('?q=%20phone%20&q=other&page=1&order=asc&x=1')
    expect(once).toBe('x=1&q=phone')
    expect(canonicalProductListingSearch(`?${once}`)).toBe(once)
  })

  it('calculates pagination boundaries safely', () => {
    expect(listingOffset(1)).toBe(0)
    expect(listingOffset(2)).toBe(12)
    expect(getTotalPages(0)).toBe(0)
    expect(getTotalPages(24)).toBe(2)
    expect(getTotalPages(25)).toBe(3)
  })
})
