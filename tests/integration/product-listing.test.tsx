import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import ProductListPage from '@/pages/ProductListPage'
import { ApiError } from '@/services/api/api-error'
import { productKeys } from '@/constants/query-keys'
import type { Product, ProductsResponse } from '@/types/product.types'
import { DEFAULT_PRODUCT_LIMIT, DEFAULT_PRODUCT_SKIP } from '@/utils/product-query-params'
import { getProducts } from '@/services/product.service'

vi.mock('@/services/product.service', () => ({
  getProducts: vi.fn(),
}))

const listingParams = {
  limit: DEFAULT_PRODUCT_LIMIT,
  skip: DEFAULT_PRODUCT_SKIP,
}

const product: Product = {
  id: 12,
  title: 'Aster Wireless Headphones',
  description: 'Wireless headphones for everyday listening.',
  category: 'audio',
  price: 129.5,
  rating: 4.6,
  stock: 8,
  thumbnail: 'https://example.test/headphones.jpg',
  images: ['https://example.test/headphones.jpg'],
}

const response: ProductsResponse = {
  products: [product],
  total: 1,
  skip: 0,
  limit: 12,
}

const clients: QueryClient[] = []

function createClient() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 60_000,
        gcTime: Infinity,
      },
    },
  })
  clients.push(queryClient)
  return queryClient
}

function renderPage(queryClient = createClient()) {
  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/products']}>
          <Routes>
            <Route path="/products" element={<ProductListPage />} />
            <Route path="/products/:id" element={<h1>Product detail route</h1>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    ),
  }
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getProducts).mockResolvedValue(response)
})

afterEach(() => {
  clients.splice(0).forEach((queryClient) => queryClient.clear())
})

describe('ProductListPage', () => {
  it('requests the initial collection and renders product details and navigation', async () => {
    const user = userEvent.setup()
    renderPage()

    expect(await screen.findByText(product.title)).toBeInTheDocument()
    expect(getProducts).toHaveBeenCalledWith(listingParams, expect.any(AbortSignal))
    expect(screen.getByRole('img', { name: product.title })).toHaveAttribute(
      'src',
      product.thumbnail,
    )
    expect(screen.getByText('$129.50')).toBeInTheDocument()
    expect(screen.getByLabelText('Rating 4.6 out of 5')).toBeInTheDocument()
    expect(screen.getByText('In stock')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: `View ${product.title}` }))
    expect(await screen.findByRole('heading', { name: 'Product detail route' })).toBeInTheDocument()
  })

  it('shows product card skeletons during the initial request', async () => {
    let resolveRequest!: (value: ProductsResponse) => void
    vi.mocked(getProducts).mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve
      }),
    )

    renderPage()

    const skeletonGrid = screen.getByRole('group', { name: 'Loading products' })
    expect(skeletonGrid).toHaveAttribute('aria-busy', 'true')
    expect(skeletonGrid.children).toHaveLength(DEFAULT_PRODUCT_LIMIT)
    expect(screen.queryByText(product.title)).not.toBeInTheDocument()

    resolveRequest(response)
    expect(await screen.findByText(product.title)).toBeInTheDocument()
  })

  it('shows the empty state for a valid empty collection', async () => {
    vi.mocked(getProducts).mockResolvedValueOnce({
      products: [],
      total: 0,
      skip: 0,
      limit: DEFAULT_PRODUCT_LIMIT,
    })

    renderPage()

    expect(await screen.findByRole('heading', { name: 'No products found' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('renders valid edge-case product values without inventing display data', async () => {
    const longTitle =
      'A very long product title remains readable and wraps inside the product card layout'
    vi.mocked(getProducts).mockResolvedValueOnce({
      products: [
        {
          ...product,
          title: longTitle,
          price: 0,
          rating: 0,
          stock: 0,
          thumbnail: 'https://example.test/wide-image.jpg',
        },
      ],
      total: 1,
      skip: 0,
      limit: DEFAULT_PRODUCT_LIMIT,
    })

    renderPage()

    expect(await screen.findByText(longTitle)).toBeInTheDocument()
    expect(screen.getByText('$0.00')).toBeInTheDocument()
    expect(screen.getByLabelText('Rating 0.0 out of 5')).toBeInTheDocument()
    expect(screen.getByText('Out of stock')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: longTitle })).toHaveAttribute(
      'src',
      'https://example.test/wide-image.jpg',
    )
  })

  it('shows a normalized initial error and disables Retry while it is pending', async () => {
    const user = userEvent.setup()
    let resolveRetry!: (value: ProductsResponse) => void
    vi.mocked(getProducts)
      .mockRejectedValueOnce(
        new ApiError('Unable to connect to the server. Please check your connection.', {
          kind: 'network',
        }),
      )
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveRetry = resolve
        }),
      )

    renderPage()

    expect(
      await screen.findByRole('heading', { name: 'Products could not be loaded' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Unable to connect to the server. Please check your connection.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('group', { name: 'Loading products' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
    expect(getProducts).toHaveBeenCalledTimes(2)

    resolveRetry(response)
    expect(await screen.findByText(product.title)).toBeInTheDocument()
  })

  it('keeps failed retries recoverable', async () => {
    const user = userEvent.setup()
    const networkError = new ApiError('Connection unavailable.', { kind: 'network' })
    vi.mocked(getProducts)
      .mockRejectedValueOnce(networkError)
      .mockRejectedValueOnce(networkError)
      .mockResolvedValueOnce(response)

    renderPage()
    expect(
      await screen.findByRole('heading', { name: 'Products could not be loaded' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('button', { name: 'Try again' })).toBeEnabled()
    expect(getProducts).toHaveBeenCalledTimes(2)

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText(product.title)).toBeInTheDocument()
    expect(getProducts).toHaveBeenCalledTimes(3)
  })

  it('preserves cached products while a background refetch is pending', async () => {
    let resolveRefresh!: (value: ProductsResponse) => void
    vi.mocked(getProducts).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveRefresh = resolve
      }),
    )
    const queryClient = createClient()
    queryClient.setQueryData(productKeys.list(listingParams), response)
    renderPage(queryClient)

    expect(screen.getByText(product.title)).toBeInTheDocument()
    act(() => {
      void queryClient.invalidateQueries({ queryKey: productKeys.list(listingParams) })
    })

    expect(await screen.findByRole('status')).toHaveTextContent('Refreshing products…')
    expect(screen.getByText(product.title)).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Loading products' })).not.toBeInTheDocument()

    resolveRefresh(response)
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument())
  })

  it('keeps cached products after a failed background refetch and can recover', async () => {
    const user = userEvent.setup()
    const networkError = new ApiError('The refresh failed.', { kind: 'network' })
    let resolveRefresh!: (value: ProductsResponse) => void
    vi.mocked(getProducts)
      .mockRejectedValueOnce(networkError)
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveRefresh = resolve
        }),
      )
    const queryClient = createClient()
    queryClient.setQueryData(productKeys.list(listingParams), response)
    renderPage(queryClient)

    act(() => {
      void queryClient.invalidateQueries({ queryKey: productKeys.list(listingParams) })
    })

    expect(
      await screen.findByRole('heading', { name: 'Products could not be refreshed' }),
    ).toBeInTheDocument()
    expect(screen.getByText(product.title)).toBeInTheDocument()
    expect(screen.getByText(/Showing the products already loaded/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('button', { name: 'Retrying…' })).toBeDisabled()
    expect(screen.getByText(product.title)).toBeInTheDocument()

    resolveRefresh(response)
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
    expect(screen.getByText(product.title)).toBeInTheDocument()
    expect(getProducts).toHaveBeenCalledTimes(2)
  })

  it('keeps the empty state visible after a failed refetch of an empty cached collection', async () => {
    const user = userEvent.setup()
    const emptyResponse: ProductsResponse = {
      products: [],
      total: 0,
      skip: DEFAULT_PRODUCT_SKIP,
      limit: DEFAULT_PRODUCT_LIMIT,
    }
    vi.mocked(getProducts)
      .mockRejectedValueOnce(new ApiError('The refresh failed.', { kind: 'network' }))
      .mockResolvedValueOnce(emptyResponse)
    const queryClient = createClient()
    queryClient.setQueryData(productKeys.list(listingParams), emptyResponse)
    renderPage(queryClient)

    expect(screen.getByRole('heading', { name: 'No products found' })).toBeInTheDocument()
    act(() => {
      void queryClient.invalidateQueries({ queryKey: productKeys.list(listingParams) })
    })

    expect(
      await screen.findByRole('heading', { name: 'Products could not be refreshed' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'No products found' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { name: 'No products found' })).toBeInTheDocument()
    expect(getProducts).toHaveBeenCalledTimes(2)
  })
})
