import { describe, expect, it } from 'vitest'

import {
  productReviewSchema,
  productSchema,
  productsResponseSchema,
} from '@/schemas/product.schema'

const validProduct = {
  id: 1,
  title: 'Test Smartphone',
  description: 'A smartphone for testing.',
  category: 'smartphones',
  price: 499.99,
  rating: 4.5,
  stock: 20,
  thumbnail: 'https://example.com/thumbnail.png',
  images: ['https://example.com/product.png'],
}

const validReview = {
  rating: 5,
  comment: 'Excellent product.',
  date: '2024-05-23T08:56:21.618Z',
  reviewerName: 'Test User',
  reviewerEmail: 'test@example.com',
}

const validResponse = {
  products: [validProduct],
  total: 1,
  skip: 0,
  limit: 12,
}

describe('productSchema', () => {
  it('accepts a valid product', () => {
    expect(productSchema.parse(validProduct)).toEqual(validProduct)
  })

  it.each([
    { id: 0 },
    { id: -1 },
    { id: 1.5 },
    { title: '' },
    { title: '   ' },
    { price: -1 },
    { price: '499.99' },
    { price: Infinity },
    { stock: -1 },
    { stock: 1.5 },
    { stock: null },
    { rating: 5.1 },
    { rating: -1 },
    { thumbnail: 'invalid-url' },
    { images: ['ftp://example.com/image.png'] },
  ])('rejects invalid product fields: %j', (overrides) => {
    const result = productSchema.safeParse({
      ...validProduct,
      ...overrides,
    })

    expect(result.success).toBe(false)
  })

  it('accepts a product with zero price', () => {
    const result = productSchema.safeParse({
      ...validProduct,
      price: 0,
    })

    expect(result.success).toBe(true)
  })

  it('accepts an out-of-stock product', () => {
    const result = productSchema.safeParse({
      ...validProduct,
      stock: 0,
    })

    expect(result.success).toBe(true)
  })

  it('accepts an empty images array', () => {
    const result = productSchema.safeParse({
      ...validProduct,
      images: [],
    })

    expect(result.success).toBe(true)
  })

  it('strips unknown product fields', () => {
    const result = productSchema.parse({
      ...validProduct,
      weight: 10,
      minimumOrderQuantity: 5,
    })

    expect(result).not.toHaveProperty('weight')
    expect(result).not.toHaveProperty('minimumOrderQuantity')
  })
})

describe('productReviewSchema', () => {
  it('accepts a valid product review', () => {
    expect(productReviewSchema.safeParse(validReview).success).toBe(true)
  })

  it('rejects an invalid review date', () => {
    const result = productReviewSchema.safeParse({
      ...validReview,
      date: 'invalid-date',
    })

    expect(result.success).toBe(false)
  })

  it('rejects an invalid nested product review', () => {
    const result = productSchema.safeParse({
      ...validProduct,
      reviews: [
        {
          ...validReview,
          rating: 6,
        },
      ],
    })

    expect(result.success).toBe(false)
  })
})

describe('productsResponseSchema', () => {
  it('accepts a valid products response', () => {
    expect(productsResponseSchema.parse(validResponse)).toEqual(validResponse)
  })

  it('accepts an empty products response', () => {
    const result = productsResponseSchema.safeParse({
      products: [],
      total: 0,
      skip: 0,
      limit: 12,
    })

    expect(result.success).toBe(true)
  })

  it('accepts a limit of zero', () => {
    const result = productsResponseSchema.safeParse({
      ...validResponse,
      limit: 0,
    })

    expect(result.success).toBe(true)
  })

  it.each([
    { total: -1 },
    { skip: 1.5 },
    {
      products: [
        {
          ...validProduct,
          price: 'invalid',
        },
      ],
    },
  ])('rejects invalid products responses: %j', (overrides) => {
    const result = productsResponseSchema.safeParse({
      ...validResponse,
      ...overrides,
    })

    expect(result.success).toBe(false)
  })
})
