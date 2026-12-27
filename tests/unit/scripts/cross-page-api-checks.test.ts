import { describe, expect, it } from 'vitest'

// @ts-expect-error The verifier helper is plain JavaScript executed directly by Node.
import { validateCrossPageResults } from '../../../scripts/cross-page-api-checks.mjs'

const pageSize = 12

function makePages(total: number) {
  const products = Array.from({ length: total }, (_, index) => ({
    id: index + 1,
    price: 100 - index,
  }))
  const firstProducts = products.slice(0, pageSize)
  const secondProducts = products.slice(pageSize)
  return {
    firstPage: { products: firstProducts, total, skip: 0, limit: firstProducts.length },
    secondPage: { products: secondProducts, total, skip: pageSize, limit: secondProducts.length },
    requestedPageSize: pageSize,
  }
}

describe('validateCrossPageResults', () => {
  it.each([16, 23])(
    'accepts a valid partial last page with total %i and response limit equal to returned count',
    (total) => {
      expect(validateCrossPageResults(makePages(total))).toEqual([])
    },
  )

  it('does not require an undocumented ID order when prices tie across pages', () => {
    const pages = {
      firstPage: {
        products: [
          { id: 90, price: 20 },
          { id: 3, price: 20 },
        ],
        total: 4,
        skip: 0,
        limit: 2,
      },
      secondPage: {
        products: [
          { id: 70, price: 20 },
          { id: 4, price: 20 },
        ],
        total: 4,
        skip: 2,
        limit: 2,
      },
      requestedPageSize: 2,
    }

    expect(validateCrossPageResults(pages)).toEqual([])
  })

  it('reports incorrect offsets, inconsistent totals, short pages, and invalid response limits', () => {
    const pages = makePages(16)
    pages.firstPage.skip = 1
    pages.secondPage.total = 17
    pages.secondPage.products.pop()
    pages.secondPage.limit = 12

    expect(validateCrossPageResults(pages)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('page 1 has skip 1'),
        expect.stringContaining('page 2 total 17 differs'),
        expect.stringContaining('page 2 returned 3 products; expected 4'),
        expect.stringContaining('page 2 response limit 12 does not match its 3 returned products'),
      ]),
    )
  })

  it('reports duplicate IDs and descending price violations, including page boundary order', () => {
    const pages = makePages(16)
    const first = pages.firstPage.products[0]
    const last = pages.firstPage.products.at(-1)
    const next = pages.secondPage.products[0]
    if (!first || !last || !next) throw new Error('Expected two populated pages')
    next.id = first.id
    next.price = last.price + 1

    const failures = validateCrossPageResults(pages)
    expect(failures).toContain('duplicate product IDs were returned across pages 1 and 2')
    expect(failures).toContain('page 2 begins with a higher price than the final product on page 1')
  })

  it('reports descending price violations within an individual page', () => {
    const pages = makePages(16)
    const [first, second] = pages.secondPage.products
    if (!first || !second) throw new Error('Expected two products on page 2')
    second.price = first.price + 1

    expect(validateCrossPageResults(pages)).toContain(
      'prices are not in descending order within one or both pages',
    )
  })
})
