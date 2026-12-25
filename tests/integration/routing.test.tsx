import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from '@/App'
import { getProductsForListing } from '@/services/product.service'
import { getCategories } from '@/services/category.service'
import type { ProductsResponse } from '@/types/product.types'

vi.mock('@/services/product.service', () => ({
  getProductsForListing: vi.fn(),
}))

vi.mock('@/services/category.service', () => ({
  getCategories: vi.fn(),
}))

const emptyProductResponse: ProductsResponse = {
  products: [],
  total: 0,
  skip: 0,
  limit: 12,
}

let queryClient: QueryClient

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getProductsForListing).mockResolvedValue(emptyProductResponse)
  vi.mocked(getCategories).mockResolvedValue([])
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
  cleanup()
  queryClient.clear()
})

function renderAtRoute(path: string) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('Application routing', () => {
  it('redirects the home page to products', async () => {
    renderAtRoute('/')

    expect(
      await screen.findByRole('heading', {
        name: 'Products',
      }),
    ).toBeInTheDocument()
  })

  it('renders the product detail page', () => {
    renderAtRoute('/products/1')

    expect(screen.getByText('Product ID: 1')).toBeInTheDocument()
  })

  it('renders the shopping cart page', () => {
    renderAtRoute('/cart')

    expect(
      screen.getByRole('heading', {
        name: 'Shopping Cart',
      }),
    ).toBeInTheDocument()
  })

  it('renders the checkout page', () => {
    renderAtRoute('/checkout')

    expect(
      screen.getByRole('heading', {
        name: 'Checkout',
      }),
    ).toBeInTheDocument()
  })

  it('renders the order confirmation page', () => {
    renderAtRoute('/order-confirmation/TEST-001')

    expect(screen.getByText('Order ID: TEST-001')).toBeInTheDocument()
  })

  it('renders the not found page', () => {
    renderAtRoute('/invalid-route')

    expect(
      screen.getByRole('heading', {
        name: '404',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to products' })).toHaveAttribute(
      'href',
      '/products',
    )
  })

  it('returns from the not found page to the product route', async () => {
    const user = userEvent.setup()
    renderAtRoute('/invalid-route')
    await user.click(screen.getByRole('link', { name: 'Back to products' }))
    expect(
      await screen.findByRole('heading', {
        name: 'Products',
      }),
    ).toBeInTheDocument()
  })
})
