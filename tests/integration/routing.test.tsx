import CartProvider from '@/providers/CartProvider'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from '@/App'
import { getProductById, getProductsForListing } from '@/services/product.service'
import { getCategories } from '@/services/category.service'
import type { ProductsResponse } from '@/types/product.types'

vi.mock('@/services/product.service', () => ({
  getProductById: vi.fn(),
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
  vi.mocked(getProductById).mockResolvedValue({
    id: 1,
    title: 'Routing product',
    description: 'A test product.',
    category: 'test-category',
    price: 10,
    rating: 4,
    stock: 2,
    thumbnail: 'https://example.com/product.jpg',
    images: [],
  })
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
        <CartProvider>
          <App />
        </CartProvider>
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

  it('submits header search to the catalog and resets the page while retaining sort', async () => {
    const user = userEvent.setup()
    vi.mocked(getProductsForListing).mockResolvedValue({ ...emptyProductResponse, total: 25 })
    renderAtRoute('/products?sortBy=price&order=asc&page=2')
    await user.type(screen.getByRole('searchbox', { name: 'Search catalog' }), '  laptop  {Enter}')
    expect(screen.getByRole('searchbox', { name: 'Search products' })).toHaveValue('laptop')
    expect(getProductsForListing).toHaveBeenLastCalledWith(
      { q: 'laptop', category: '', page: 1, sort: { sortBy: 'price', order: 'asc' } },
      expect.any(AbortSignal),
    )
  })

  it('renders the product detail page', async () => {
    renderAtRoute('/products/1')

    expect(await screen.findByRole('heading', { name: 'Routing product' })).toBeInTheDocument()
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

  it('renders safe confirmation recovery for an order URL without a snapshot', () => {
    renderAtRoute('/order-confirmation/TEST-001')

    expect(screen.getByRole('heading', { name: 'Order details unavailable' })).toBeVisible()
    expect(screen.queryByText('Order ID: TEST-001')).toBeNull()
    expect(screen.getByRole('link', { name: 'Continue Shopping' })).toHaveAttribute(
      'href',
      '/products',
    )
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
