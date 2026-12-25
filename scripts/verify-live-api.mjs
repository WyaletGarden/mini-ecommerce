import { categoriesResponseSchema } from '../src/schemas/category.schema.ts'
import { productSchema, productsResponseSchema } from '../src/schemas/product.schema.ts'
import { validateCrossPageResults } from './cross-page-api-checks.mjs'

const baseUrl = 'https://dummyjson.com'
const results = []

async function verifyEndpoint({ id, path, schema, assertPayload }) {
  const url = `${baseUrl}${path}`
  const startedAt = performance.now()

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(30_000) })
    const durationMs = Math.round(performance.now() - startedAt)
    const contentType = response.headers.get('content-type') ?? ''

    if (response.status !== 200) {
      results.push({
        id,
        url,
        status: response.status,
        contentType,
        durationMs,
        json: 'NOT_CHECKED',
        schema: 'NOT_CHECKED',
        assertions: 'FAIL: expected HTTP 200',
        result: 'FAIL',
      })
      return
    }

    let payload

    try {
      payload = await response.json()
    } catch {
      results.push({
        id,
        url,
        status: response.status,
        contentType,
        durationMs,
        json: 'FAIL',
        schema: 'NOT_CHECKED',
        assertions: 'NOT_CHECKED',
        result: 'FAIL',
      })
      return
    }

    const parsed = schema.safeParse(payload)
    const assertionMessages = parsed.success
      ? [
          ...assertPayload(parsed.data),
          ...(contentType.includes('application/json') ? [] : ['expected JSON Content-Type']),
        ]
      : []
    const schemaIssues = parsed.success
      ? []
      : parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    const assertionsPass = assertionMessages.length === 0

    results.push({
      id,
      url,
      status: response.status,
      contentType,
      durationMs,
      json: 'PASS',
      schema: parsed.success ? 'PASS' : 'FAIL',
      assertions: assertionsPass ? 'PASS' : `FAIL: ${assertionMessages.join('; ')}`,
      schemaIssues,
      result: parsed.success && assertionsPass ? 'PASS' : 'FAIL',
    })
  } catch (error) {
    results.push({
      id,
      url,
      status: 'NO_RESPONSE',
      durationMs: Math.round(performance.now() - startedAt),
      json: 'NOT_CHECKED',
      schema: 'NOT_CHECKED',
      assertions: 'NOT_CHECKED',
      error: error instanceof Error ? error.message : String(error),
      result: 'BLOCKED',
    })
  }
}

const productCollectionChecks = [
  {
    id: 'API-01',
    path: '/products?limit=12&skip=0',
    assertPayload: (data) => [
      ...(data.products.length === 12 ? [] : ['expected 12 products']),
      ...(data.limit === 12 ? [] : ['expected limit 12']),
      ...(data.skip === 0 ? [] : ['expected skip 0']),
    ],
  },
  {
    id: 'API-03',
    path: '/products/search?q=phone',
    assertPayload: () => [],
  },
  {
    id: 'API-05',
    path: '/products/category/smartphones',
    assertPayload: (data) =>
      data.products.every((product) => product.category === 'smartphones')
        ? []
        : ['response contains a product outside smartphones'],
  },
  {
    id: 'API-06',
    path: '/products?limit=12&sortBy=price&order=asc',
    assertPayload: (data) => {
      const sorted = data.products.every(
        (product, index, products) => index === 0 || products[index - 1].price <= product.price,
      )
      return [
        ...(data.limit === 12 ? [] : ['expected limit 12']),
        ...(data.skip === 0 ? [] : ['expected skip 0']),
        ...(sorted ? [] : ['prices are not in nondecreasing order']),
      ]
    },
  },
  {
    id: 'API-07',
    path: '/products?limit=0',
    assertPayload: (data) => [
      ...(data.products.length === data.total
        ? []
        : ['limit=0 did not return the complete collection']),
    ],
  },
  {
    id: 'API-09',
    path: '/products/category/smartphones?limit=12&skip=12&sortBy=price&order=desc',
    assertPayload: (data) => [
      ...(data.products.every((product) => product.category === 'smartphones')
        ? []
        : ['response contains a product outside smartphones']),
      ...(data.products.every(
        (product, index, products) => index === 0 || products[index - 1].price >= product.price,
      )
        ? []
        : ['category results are not sorted by descending price']),
      ...(data.skip === 12 ? [] : ['expected skip 12']),
    ],
  },
  {
    id: 'API-10',
    path: '/products/search?q=phone&limit=12&skip=12&sortBy=price&order=desc',
    assertPayload: (data) => [
      ...(data.skip === 12 ? [] : ['expected skip 12']),
      ...(data.products.every(
        (product, index, products) => index === 0 || products[index - 1].price >= product.price,
      )
        ? []
        : ['search results are not sorted by descending price']),
    ],
  },
  {
    id: 'API-11',
    path: '/products/search?q=phone&limit=0&skip=0',
    assertPayload: (data) => {
      const ids = data.products.map((product) => product.id)
      return [
        ...(data.products.length > 0 ? [] : ['expected a non-empty phone candidate set']),
        ...(data.products.length === data.total ? [] : ['candidate count does not equal total']),
        ...(data.skip === 0 ? [] : ['expected candidate retrieval to start at skip 0']),
        ...(new Set(ids).size === ids.length
          ? []
          : ['candidate set contains duplicate product IDs']),
      ]
    },
  },
]

const checks = [
  ...productCollectionChecks.map((check) =>
    verifyEndpoint({ ...check, schema: productsResponseSchema }),
  ),
  verifyEndpoint({
    id: 'API-02',
    path: '/products/1',
    schema: productSchema,
    assertPayload: (data) => (data.id === 1 ? [] : ['expected product ID 1']),
  }),
  verifyEndpoint({
    id: 'API-04',
    path: '/products/categories',
    schema: categoriesResponseSchema,
    assertPayload: () => [],
  }),
]

await Promise.all(checks)

async function verifyCrossPageOrdering({ id, endpoint }) {
  const requestedPageSize = 12
  const startedAt = performance.now()
  const probe = {
    id,
    required: false,
    kind: 'CROSS_PAGE_ORDER_AND_PAGINATION',
    endpoint,
  }

  try {
    const fetchPage = async (skip) => {
      const url = new URL(`${baseUrl}${endpoint}`)
      url.searchParams.set('limit', String(requestedPageSize))
      url.searchParams.set('skip', String(skip))
      url.searchParams.set('sortBy', 'price')
      url.searchParams.set('order', 'desc')
      const response = await fetch(url, {
        signal: AbortSignal.timeout(30_000),
      })
      if (response.status !== 200) return { status: response.status }
      let payload
      try {
        payload = await response.json()
      } catch {
        return {
          status: response.status,
          contentType: response.headers.get('content-type') ?? '',
          invalidJson: true,
        }
      }
      return {
        status: response.status,
        contentType: response.headers.get('content-type') ?? '',
        parsed: productsResponseSchema.safeParse(payload),
      }
    }

    const first = await fetchPage(0)
    probe.durationMs = Math.round(performance.now() - startedAt)
    if (first.status !== 200) {
      probe.outcome = 'FAIL'
      probe.detail = `Page 1 returned HTTP ${first.status}; expected HTTP 200.`
      probe.result = 'FAIL'
      results.push(probe)
      return
    }
    if (first.invalidJson) {
      probe.outcome = 'FAIL'
      probe.detail = 'Page 1 returned invalid JSON.'
      probe.result = 'FAIL'
      results.push(probe)
      return
    }
    if (!first.parsed?.success || !first.contentType.includes('application/json')) {
      probe.outcome = 'FAIL'
      probe.detail = [
        ...(!first.parsed?.success ? ['page 1 failed product response schema validation'] : []),
        ...(!first.contentType.includes('application/json')
          ? ['page 1 did not use JSON Content-Type']
          : []),
      ].join('; ')
      probe.result = 'FAIL'
      results.push(probe)
      return
    }

    const firstPage = first.parsed.data
    probe.total = firstPage.total
    if (firstPage.total <= 12) {
      probe.outcome = 'INCONCLUSIVE'
      probe.detail = 'The live dataset has no second page for this endpoint.'
      probe.result = 'INCONCLUSIVE'
      results.push(probe)
      return
    }
    probe.required = true

    const second = await fetchPage(12)
    probe.durationMs = Math.round(performance.now() - startedAt)
    if (
      second.status !== 200 ||
      second.invalidJson ||
      !second.parsed?.success ||
      !second.contentType.includes('application/json')
    ) {
      probe.outcome = 'FAIL'
      const reasons = []
      if (second.status !== 200) reasons.push(`page 2 returned HTTP ${second.status}`)
      if (second.invalidJson) reasons.push('page 2 returned invalid JSON')
      if (second.status === 200 && !second.parsed?.success) {
        reasons.push('page 2 failed product response schema validation')
      }
      if (second.status === 200 && !second.contentType?.includes('application/json')) {
        reasons.push('page 2 did not use JSON Content-Type')
      }
      probe.detail = reasons.join('; ')
      probe.result = 'FAIL'
      results.push(probe)
      return
    }

    const secondPage = second.parsed.data
    const failures = validateCrossPageResults({
      firstPage,
      secondPage,
      requestedPageSize,
    })

    probe.page1Ids = firstPage.products.map((product) => product.id)
    probe.page2Ids = secondPage.products.map((product) => product.id)
    probe.requestedPageSize = requestedPageSize
    probe.returnedProductCounts = {
      page1: firstPage.products.length,
      page2: secondPage.products.length,
    }
    probe.pageMetadata = {
      page1: { skip: firstPage.skip, limit: firstPage.limit, total: firstPage.total },
      page2: { skip: secondPage.skip, limit: secondPage.limit, total: secondPage.total },
    }
    probe.outcome = failures.length === 0 ? 'PASS' : 'FAIL'
    probe.detail =
      failures.length === 0
        ? 'Page metadata, unique IDs, and descending price ordering hold across pages 1 and 2.'
        : failures.join('; ')
    probe.result = probe.outcome
  } catch (error) {
    probe.durationMs = Math.round(performance.now() - startedAt)
    probe.outcome = 'BLOCKED'
    probe.detail = error instanceof Error ? error.message : String(error)
    probe.result = 'BLOCKED'
  }
  results.push(probe)
}

await Promise.all([
  verifyCrossPageOrdering({ id: 'API-09-CROSS-PAGE', endpoint: '/products/category/smartphones' }),
  verifyCrossPageOrdering({ id: 'API-10-CROSS-PAGE', endpoint: '/products/search?q=phone' }),
])

async function probeSearchCategoryCapability() {
  const id = 'API-08'
  const url = `${baseUrl}/products/search?q=phone&limit=0&skip=0&category=smartphones`
  const startedAt = performance.now()
  const probe = {
    id,
    required: false,
    kind: 'OPTIONAL_CAPABILITY_PROBE',
    url,
  }

  try {
    const [combinedResponse, candidatesResponse] = await Promise.all([
      fetch(url, { signal: AbortSignal.timeout(30_000) }),
      fetch(`${baseUrl}/products/search?q=phone&limit=0&skip=0`, {
        signal: AbortSignal.timeout(30_000),
      }),
    ])
    probe.durationMs = Math.round(performance.now() - startedAt)

    if (combinedResponse.status >= 400 && combinedResponse.status < 500) {
      probe.outcome = 'UNSUPPORTED'
      probe.detail = `Provider returned HTTP ${combinedResponse.status} for the optional category parameter.`
      probe.result = 'UNSUPPORTED'
      results.push(probe)
      return
    }
    if (combinedResponse.status !== 200 || candidatesResponse.status !== 200) {
      probe.outcome = 'INCONCLUSIVE'
      probe.detail = `Expected HTTP 200 to compare responses; received ${combinedResponse.status} and ${candidatesResponse.status}.`
      probe.result = 'INCONCLUSIVE'
      results.push(probe)
      return
    }

    let combinedPayload
    let candidatePayload
    try {
      ;[combinedPayload, candidatePayload] = await Promise.all([
        combinedResponse.json(),
        candidatesResponse.json(),
      ])
    } catch {
      probe.outcome = 'FAIL'
      probe.detail = 'One capability probe response was not valid JSON.'
      probe.result = 'FAIL'
      results.push(probe)
      return
    }

    const combined = productsResponseSchema.safeParse(combinedPayload)
    const candidates = productsResponseSchema.safeParse(candidatePayload)
    const contentTypesValid =
      (combinedResponse.headers.get('content-type') ?? '').includes('application/json') &&
      (candidatesResponse.headers.get('content-type') ?? '').includes('application/json')
    if (!combined.success || !candidates.success || !contentTypesValid) {
      probe.outcome = 'FAIL'
      probe.detail = contentTypesValid
        ? 'One capability probe response failed the product response schema.'
        : 'One capability probe response did not use JSON Content-Type.'
      probe.schemaIssues = [
        ...(!combined.success
          ? combined.error.issues.map(
              (issue) => `combined ${issue.path.join('.')}: ${issue.message}`,
            )
          : []),
        ...(!candidates.success
          ? candidates.error.issues.map(
              (issue) => `candidates ${issue.path.join('.')}: ${issue.message}`,
            )
          : []),
      ]
      probe.result = 'FAIL'
      results.push(probe)
      return
    }

    if (
      candidates.data.products.length === 0 ||
      candidates.data.products.length !== candidates.data.total ||
      candidates.data.skip !== 0
    ) {
      probe.outcome = 'INCONCLUSIVE'
      probe.detail = 'The complete non-empty baseline search set was not available for comparison.'
      probe.result = 'INCONCLUSIVE'
      results.push(probe)
      return
    }

    const expectedIds = candidates.data.products
      .filter((product) => product.category === 'smartphones')
      .map((product) => product.id)
      .sort((first, second) => first - second)
    const actualIds = combined.data.products
      .map((product) => product.id)
      .sort((first, second) => first - second)
    const matchesExpected =
      combined.data.total === expectedIds.length &&
      actualIds.length === expectedIds.length &&
      new Set(actualIds).size === actualIds.length &&
      actualIds.every((productId, index) => productId === expectedIds[index])

    probe.outcome = matchesExpected ? 'SUPPORTED' : 'UNSUPPORTED'
    probe.detail = matchesExpected
      ? 'Combined response matches the ID set independently filtered from complete search candidates.'
      : 'Combined response differs from the independently filtered candidates; the application uses its hybrid strategy.'
    probe.expectedFilteredTotal = expectedIds.length
    probe.observedTotal = combined.data.total
    probe.result = probe.outcome
  } catch (error) {
    probe.durationMs = Math.round(performance.now() - startedAt)
    probe.outcome = 'BLOCKED'
    probe.detail = error instanceof Error ? error.message : String(error)
    probe.result = 'BLOCKED'
  }

  results.push(probe)
}

await probeSearchCategoryCapability()

const negativeUrl = `${baseUrl}/products/999999999`
const negativeStartedAt = performance.now()

try {
  const response = await fetch(negativeUrl, { signal: AbortSignal.timeout(30_000) })
  results.push({
    id: 'NEGATIVE-404',
    url: negativeUrl,
    status: response.status,
    durationMs: Math.round(performance.now() - negativeStartedAt),
    result: response.status === 404 ? 'PASS' : 'FAIL',
  })
} catch (error) {
  results.push({
    id: 'NEGATIVE-404',
    url: negativeUrl,
    status: 'NO_RESPONSE',
    durationMs: Math.round(performance.now() - negativeStartedAt),
    error: error instanceof Error ? error.message : String(error),
    result: 'BLOCKED',
  })
}

const orderedResults = results.sort((first, second) => first.id.localeCompare(second.id))
for (const result of orderedResults) {
  if (result.required === undefined) result.required = true
}
const requiredResults = orderedResults.filter((result) => result.required)
const requiredFailures = requiredResults.filter((result) => result.result !== 'PASS')
const schemaOrResponseFailures = orderedResults.filter((result) => result.result === 'FAIL')
console.log(
  JSON.stringify(
    {
      verifiedAt: new Date().toISOString(),
      summary: {
        requiredChecks: requiredResults.length,
        requiredPassed: requiredResults.filter((result) => result.result === 'PASS').length,
        requiredFailures: requiredFailures.length,
        malformedOrAssertionFailures: schemaOrResponseFailures.length,
        optionalCapabilities: orderedResults.filter((result) => !result.required),
      },
      results: orderedResults,
    },
    null,
    2,
  ),
)

if (requiredFailures.length > 0 || schemaOrResponseFailures.length > 0) {
  process.exitCode = 1
}
