export function validateCrossPageResults({ firstPage, secondPage, requestedPageSize }) {
  const failures = []
  const pages = [
    { name: 'page 1', data: firstPage, expectedSkip: 0 },
    { name: 'page 2', data: secondPage, expectedSkip: requestedPageSize },
  ]

  for (const page of pages) {
    const expectedCount = Math.min(
      requestedPageSize,
      Math.max(0, firstPage.total - page.expectedSkip),
    )
    if (page.data.skip !== page.expectedSkip) {
      failures.push(`${page.name} has skip ${page.data.skip}; expected ${page.expectedSkip}`)
    }
    if (page.data.total !== firstPage.total) {
      failures.push(
        `${page.name} total ${page.data.total} differs from page 1 total ${firstPage.total}`,
      )
    }
    if (page.data.products.length !== expectedCount) {
      failures.push(
        `${page.name} returned ${page.data.products.length} products; expected ${expectedCount} for total ${firstPage.total} at skip ${page.expectedSkip}`,
      )
    }
    if (!Number.isSafeInteger(page.data.limit) || page.data.limit !== page.data.products.length) {
      failures.push(
        `${page.name} response limit ${page.data.limit} does not match its ${page.data.products.length} returned products (request page size ${requestedPageSize})`,
      )
    }
  }

  const ids = [...firstPage.products, ...secondPage.products].map((product) => product.id)
  if (new Set(ids).size !== ids.length) {
    failures.push('duplicate product IDs were returned across pages 1 and 2')
  }

  const descendingWithinPages = [firstPage.products, secondPage.products].every((products) =>
    products.every((product, index) => index === 0 || products[index - 1].price >= product.price),
  )
  if (!descendingWithinPages) {
    failures.push('prices are not in descending order within one or both pages')
  }
  if (
    firstPage.products.length > 0 &&
    secondPage.products.length > 0 &&
    firstPage.products.at(-1).price < secondPage.products[0].price
  ) {
    failures.push('page 2 begins with a higher price than the final product on page 1')
  }

  return failures
}
