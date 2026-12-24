import { categoriesResponseSchema } from '../src/schemas/category.schema.ts'
import { productSchema, productsResponseSchema } from '../src/schemas/product.schema.ts'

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
console.log(
  JSON.stringify({ verifiedAt: new Date().toISOString(), results: orderedResults }, null, 2),
)

if (orderedResults.some((result) => result.result !== 'PASS')) {
  process.exitCode = 1
}
