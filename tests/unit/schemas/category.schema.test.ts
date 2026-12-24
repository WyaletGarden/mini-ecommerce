import { describe, expect, it } from 'vitest'

import { categorySchema, categoriesResponseSchema } from '@/schemas/category.schema'

const validCategory = {
  slug: 'smartphones',
  name: 'Smartphones',
  url: 'https://dummyjson.com/products/category/smartphones',
}

describe('categorySchema', () => {
  it('accepts a valid category', () => {
    expect(categorySchema.parse(validCategory)).toEqual(validCategory)
  })

  it.each([
    { slug: '' },
    { slug: '   ' },
    { name: '' },
    { url: 'invalid-url' },
    { url: 'ftp://example.com/category' },
  ])('rejects invalid category fields: %j', (overrides) => {
    const result = categorySchema.safeParse({
      ...validCategory,
      ...overrides,
    })

    expect(result.success).toBe(false)
  })
})

describe('categoriesResponseSchema', () => {
  it('accepts a valid categories array', () => {
    const categories = [validCategory]

    expect(categoriesResponseSchema.parse(categories)).toEqual(categories)
  })

  it('accepts an empty categories array', () => {
    expect(categoriesResponseSchema.parse([])).toEqual([])
  })

  it('rejects a non-array response', () => {
    const result = categoriesResponseSchema.safeParse({
      categories: [validCategory],
    })

    expect(result.success).toBe(false)
  })

  it('rejects duplicate category slugs', () => {
    const result = categoriesResponseSchema.safeParse([
      validCategory,
      {
        ...validCategory,
        name: 'Duplicate Smartphones',
      },
    ])

    expect(result.success).toBe(false)
  })
})
