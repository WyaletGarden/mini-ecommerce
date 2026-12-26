import { describe, expect, it } from 'vitest'

import { getProductImages, normalizeProductQuantity, parseProductId } from '@/utils/product-detail'

describe('parseProductId', () => {
  it('accepts positive safe integer route identifiers', () => {
    expect(parseProductId('1')).toBe(1)
    expect(parseProductId('42')).toBe(42)
    expect(parseProductId('9007199254740991')).toBe(9007199254740991)
  })

  it.each(['0', '-1', 'abc', '1.5', '1abc', '1e2', '9007199254740992', undefined])(
    'rejects invalid route identifier %s',
    (value) => {
      expect(parseProductId(value)).toBeNull()
    },
  )
})

describe('normalizeProductQuantity', () => {
  it('clamps in-stock quantities to the inclusive stock range', () => {
    expect(normalizeProductQuantity(0, 5)).toBe(1)
    expect(normalizeProductQuantity(2.9, 5)).toBe(2)
    expect(normalizeProductQuantity(8, 5)).toBe(5)
  })

  it('uses zero for out-of-stock products and one for single stock', () => {
    expect(normalizeProductQuantity(5, 0)).toBe(0)
    expect(normalizeProductQuantity(0, 1)).toBe(1)
    expect(normalizeProductQuantity(3, 1)).toBe(1)
  })
})

describe('getProductImages', () => {
  it('orders the thumbnail first and removes duplicate or empty sources', () => {
    expect(getProductImages('main.jpg', ['main.jpg', '', 'detail.jpg'])).toEqual([
      'main.jpg',
      'detail.jpg',
    ])
  })
})
