import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import ProductListPage from '@/pages/ProductListPage'
import { ApiError } from '@/services/api/api-error'
import { productKeys } from '@/constants/query-keys'
import type { Product, ProductsResponse } from '@/types/product.types'
import { DEFAULT_PRODUCT_LIMIT, DEFAULT_PRODUCT_SKIP } from '@/utils/product-query-params'
import { DEFAULT_PRODUCT_LISTING_STATE } from '@/utils/product-listing-state'
import { getProductsForListing } from '@/services/product.service'
import { getCategories } from '@/services/category.service'

vi.mock('@/services/product.service', () => ({
  getProductsForListing: vi.fn(),
}))

vi.mock('@/services/category.service', () => ({
  getCategories: vi.fn(),
}))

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

function renderPage(
  initialPath = '/products',
  queryClient = createClient(),
  initialEntries = [initialPath],
  strict = false,
) {
  return {
    queryClient,
    ...render(
      strict ? (
        <StrictMode>
          <QueryClientProvider client={queryClient}>
            <MemoryRouter initialEntries={initialEntries}>
              <Routes>
                <Route
                  path="/products"
                  element={
                    <>
                      <ProductListPage />
                      <RouterProbe />
                    </>
                  }
                />
                <Route path="/products/:id" element={<h1>Product detail route</h1>} />
              </Routes>
            </MemoryRouter>
          </QueryClientProvider>
        </StrictMode>
      ) : (
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={initialEntries}>
            <Routes>
              <Route
                path="/products"
                element={
                  <>
                    <ProductListPage />
                    <RouterProbe />
                  </>
                }
              />
              <Route path="/products/:id" element={<h1>Product detail route</h1>} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      ),
    ),
  }
}

function RouterProbe() {
  const location = useLocation()
  const navigate = useNavigate()
  return (
    <>
      <div data-testid="current-url">{`${location.pathname}${location.search}`}</div>
      <button type="button" onClick={() => navigate(-1)}>
        History back
      </button>
      <button type="button" onClick={() => navigate(1)}>
        History forward
      </button>
    </>
  )
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getProductsForListing).mockResolvedValue(response)
  vi.mocked(getCategories).mockResolvedValue([
    { slug: 'audio', name: 'Audio', url: 'https://dummyjson.com/products/category/audio' },
  ])
})

afterEach(() => {
  vi.useRealTimers()
  clients.splice(0).forEach((queryClient) => queryClient.clear())
})

describe('ProductListPage', () => {
  it('shares one selection across shortcuts, radio filters, and the category selector', async () => {
    const user = userEvent.setup()
    renderPage('/products?q=phone')
    const chip = await screen.findByRole('button', { name: 'Audio' })
    await user.click(chip)
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?q=phone&category=audio')
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('audio')
    const radio = screen.getByRole('radio', { name: 'Audio' })
    expect(radio).toBeChecked()
    await user.click(screen.getByRole('button', { name: 'All products' }))
    expect(chip).toHaveAttribute('aria-pressed', 'false')
    expect(radio).not.toBeChecked()
    await user.click(radio)
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('searchbox')).toHaveValue('phone')
  })

  it('jumps to the last page and retains the applied sort', async () => {
    const user = userEvent.setup()
    vi.mocked(getProductsForListing).mockResolvedValue({ ...response, total: 120 })
    renderPage('/products?sortBy=price&order=desc')
    await user.click(await screen.findByRole('button', { name: 'Page 10' }))
    expect(await screen.findByText('Page 10 of 10')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Page 10' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByTestId('current-url')).toHaveTextContent(
      '/products?sortBy=price&order=desc&page=10',
    )
  })

  it('requests the initial collection and renders product details and navigation', async () => {
    const user = userEvent.setup()
    renderPage()

    expect(await screen.findByText(product.title)).toBeInTheDocument()
    expect(getProductsForListing).toHaveBeenCalledWith(
      DEFAULT_PRODUCT_LISTING_STATE,
      expect.any(AbortSignal),
    )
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

  it('restores search, category, sort, and page directly from the URL', async () => {
    const deepLink = '/products?q=phone&category=audio&sortBy=price&order=desc&page=2'
    vi.mocked(getProductsForListing).mockResolvedValue({ ...response, total: 25, skip: 12 })
    renderPage(deepLink)

    expect(await screen.findByText(product.title)).toBeInTheDocument()
    expect(getProductsForListing).toHaveBeenCalledWith(
      {
        q: 'phone',
        category: 'audio',
        sort: { sortBy: 'price', order: 'desc' },
        page: 2,
      },
      expect.any(AbortSignal),
    )
    expect(screen.getByRole('searchbox', { name: 'Search products' })).toHaveValue('phone')
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('audio')
    expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveValue('desc')
  })

  it('resets the page when a category changes and exposes the matching category state', async () => {
    const user = userEvent.setup()
    renderPage('/products?page=3')

    await screen.findByRole('option', { name: 'Audio' })
    await user.selectOptions(screen.getByRole('combobox', { name: 'Category' }), 'audio')

    await waitFor(() =>
      expect(getProductsForListing).toHaveBeenLastCalledWith(
        { q: '', category: 'audio', sort: null, page: 1 },
        expect.any(AbortSignal),
      ),
    )
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('audio')
  })

  it('represents an applied category while category options are loading', async () => {
    vi.mocked(getCategories).mockReturnValueOnce(new Promise(() => {}))
    renderPage('/products?category=audio')

    const category = screen.getByRole('combobox', { name: 'Category' })
    expect(category).toBeDisabled()
    expect(screen.getByRole('option', { name: 'Loading category: audio' })).toHaveValue('audio')
    expect(await screen.findByText(product.title)).toBeInTheDocument()
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?category=audio')
  })

  it('preserves and displays an applied category during category error, then replaces it on retry', async () => {
    const user = userEvent.setup()
    vi.mocked(getCategories)
      .mockRejectedValueOnce(new ApiError('Category service unavailable.', { kind: 'network' }))
      .mockResolvedValueOnce([
        {
          slug: 'audio',
          name: 'Audio products',
          url: 'https://dummyjson.com/products/category/audio',
        },
      ])
    renderPage('/products?category=audio')

    expect(await screen.findByRole('option', { name: 'Category unavailable: audio' })).toHaveValue(
      'audio',
    )
    expect(screen.getByRole('combobox', { name: 'Category' })).toBeDisabled()
    expect(await screen.findByText(product.title)).toBeInTheDocument()
    expect(getProductsForListing).toHaveBeenCalledWith(
      { q: '', category: 'audio', sort: null, page: 1 },
      expect.any(AbortSignal),
    )
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?category=audio')

    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await screen.findByRole('option', { name: 'Audio products' })).toHaveValue('audio')
    expect(
      screen.getAllByRole('option').filter((option) => option.getAttribute('value') === 'audio'),
    ).toHaveLength(1)
    expect(screen.getByRole('combobox', { name: 'Category' })).toBeEnabled()
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?category=audio')
  })

  it('removes an unknown category only after successful category data establishes it is invalid', async () => {
    vi.mocked(getCategories).mockResolvedValueOnce([
      { slug: 'audio', name: 'Audio', url: 'https://dummyjson.com/products/category/audio' },
    ])
    renderPage('/products?category=not-a-real-category')

    await waitFor(() => {
      expect(screen.getByTestId('current-url')).toHaveTextContent('/products')
      expect(getProductsForListing).toHaveBeenLastCalledWith(
        DEFAULT_PRODUCT_LISTING_STATE,
        expect.any(AbortSignal),
      )
    })
    expect(getProductsForListing).toHaveBeenCalledWith(
      { q: '', category: 'not-a-real-category', sort: null, page: 1 },
      expect.any(AbortSignal),
    )
  })

  it('shows product card skeletons during the initial request', async () => {
    let resolveRequest!: (value: ProductsResponse) => void
    vi.mocked(getProductsForListing).mockReturnValue(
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
    vi.mocked(getProductsForListing).mockResolvedValueOnce({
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
    vi.mocked(getProductsForListing).mockResolvedValueOnce({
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
    vi.mocked(getProductsForListing)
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
    expect(getProductsForListing).toHaveBeenCalledTimes(2)

    resolveRetry(response)
    expect(await screen.findByText(product.title)).toBeInTheDocument()
  })

  it('keeps failed retries recoverable', async () => {
    const user = userEvent.setup()
    const networkError = new ApiError('Connection unavailable.', { kind: 'network' })
    vi.mocked(getProductsForListing)
      .mockRejectedValueOnce(networkError)
      .mockRejectedValueOnce(networkError)
      .mockResolvedValueOnce(response)

    renderPage()
    expect(
      await screen.findByRole('heading', { name: 'Products could not be loaded' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('button', { name: 'Try again' })).toBeEnabled()
    expect(getProductsForListing).toHaveBeenCalledTimes(2)

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText(product.title)).toBeInTheDocument()
    expect(getProductsForListing).toHaveBeenCalledTimes(3)
  })

  it('preserves cached products while a background refetch is pending', async () => {
    let resolveRefresh!: (value: ProductsResponse) => void
    vi.mocked(getProductsForListing).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveRefresh = resolve
      }),
    )
    const queryClient = createClient()
    queryClient.setQueryData(productKeys.listing(DEFAULT_PRODUCT_LISTING_STATE), response)
    renderPage('/products', queryClient)

    expect(screen.getByText(product.title)).toBeInTheDocument()
    act(() => {
      void queryClient.invalidateQueries({
        queryKey: productKeys.listing(DEFAULT_PRODUCT_LISTING_STATE),
      })
    })

    expect(await screen.findByRole('status')).toHaveTextContent('Updating products…')
    expect(screen.getByText(product.title)).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Loading products' })).not.toBeInTheDocument()

    resolveRefresh(response)
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument())
  })

  it('keeps cached products after a failed background refetch and can recover', async () => {
    const user = userEvent.setup()
    const networkError = new ApiError('The refresh failed.', { kind: 'network' })
    let resolveRefresh!: (value: ProductsResponse) => void
    vi.mocked(getProductsForListing)
      .mockRejectedValueOnce(networkError)
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveRefresh = resolve
        }),
      )
    const queryClient = createClient()
    queryClient.setQueryData(productKeys.listing(DEFAULT_PRODUCT_LISTING_STATE), response)
    renderPage('/products', queryClient)

    act(() => {
      void queryClient.invalidateQueries({
        queryKey: productKeys.listing(DEFAULT_PRODUCT_LISTING_STATE),
      })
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
    expect(getProductsForListing).toHaveBeenCalledTimes(2)
  })

  it('keeps the empty state visible after a failed refetch of an empty cached collection', async () => {
    const user = userEvent.setup()
    const emptyResponse: ProductsResponse = {
      products: [],
      total: 0,
      skip: DEFAULT_PRODUCT_SKIP,
      limit: DEFAULT_PRODUCT_LIMIT,
    }
    vi.mocked(getProductsForListing)
      .mockRejectedValueOnce(new ApiError('The refresh failed.', { kind: 'network' }))
      .mockResolvedValueOnce(emptyResponse)
    const queryClient = createClient()
    queryClient.setQueryData(productKeys.listing(DEFAULT_PRODUCT_LISTING_STATE), emptyResponse)
    renderPage('/products', queryClient)

    expect(screen.getByRole('heading', { name: 'No products found' })).toBeInTheDocument()
    act(() => {
      void queryClient.invalidateQueries({
        queryKey: productKeys.listing(DEFAULT_PRODUCT_LISTING_STATE),
      })
    })

    expect(
      await screen.findByRole('heading', { name: 'Products could not be refreshed' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'No products found' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { name: 'No products found' })).toBeInTheDocument()
    expect(getProductsForListing).toHaveBeenCalledTimes(2)
  })

  it('debounces rapid search input, trims whitespace, and replaces the current history entry', async () => {
    vi.useFakeTimers()
    vi.mocked(getProductsForListing).mockResolvedValue({ ...response, total: 25 })
    renderPage('/products?category=audio&page=2', createClient(), [
      '/products?category=audio',
      '/products?category=audio&page=2',
    ])

    const input = screen.getByRole('searchbox', { name: 'Search products' })
    fireEvent.change(input, { target: { value: '  phone  ' } })
    expect(getProductsForListing).toHaveBeenCalledTimes(1)
    await act(async () => {
      vi.advanceTimersByTime(399)
    })
    expect(getProductsForListing).toHaveBeenCalledTimes(1)

    await act(async () => {
      vi.advanceTimersByTime(1)
      await Promise.resolve()
    })
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?q=phone&category=audio')
    expect(getProductsForListing).toHaveBeenLastCalledWith(
      { q: 'phone', category: 'audio', sort: null, page: 1 },
      expect.any(AbortSignal),
    )

    fireEvent.click(screen.getByRole('button', { name: 'History back' }))
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?category=audio')
  })

  it('submitting, clearing, resetting, and explicit filters cancel a pending draft timer', async () => {
    vi.useFakeTimers()
    renderPage('/products?q=old&category=audio&page=2')
    const input = screen.getByRole('searchbox', { name: 'Search products' })

    fireEvent.change(input, { target: { value: 'new' } })
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    await act(async () => {
      vi.advanceTimersByTime(400)
      await Promise.resolve()
    })
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?category=audio')
    expect(getProductsForListing).not.toHaveBeenCalledWith(
      expect.objectContaining({ q: 'new' }),
      expect.any(AbortSignal),
    )

    fireEvent.change(input, { target: { value: 'again' } })
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    await act(async () => {
      vi.advanceTimersByTime(400)
      await Promise.resolve()
    })
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products')
    expect(getProductsForListing).not.toHaveBeenCalledWith(
      expect.objectContaining({ q: 'again' }),
      expect.any(AbortSignal),
    )
  })

  it('submits a pending draft immediately and records the submission as a history entry', async () => {
    renderPage('/products?q=old', createClient(), ['/products', '/products?q=old'])
    await screen.findByText(product.title)
    vi.useFakeTimers()
    const input = screen.getByRole('searchbox', { name: 'Search products' })
    fireEvent.change(input, { target: { value: 'new' } })
    fireEvent.submit(screen.getByRole('search'))
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?q=new')

    fireEvent.click(screen.getByRole('button', { name: 'History back' }))
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?q=old')
    expect(input).toHaveValue('old')
    await act(async () => {
      vi.advanceTimersByTime(400)
    })
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?q=old')
  })

  it('restores the applied keyword when returning to a cleared search history entry', async () => {
    renderPage('/products?q=phone')
    await screen.findByText(product.title)
    const input = screen.getByRole('searchbox', { name: 'Search products' })

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(input).toHaveValue('')
    fireEvent.click(screen.getByRole('button', { name: 'History back' }))
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?q=phone')
    expect(input).toHaveValue('phone')
    fireEvent.click(screen.getByRole('button', { name: 'History forward' }))
    expect(input).toHaveValue('')
  })

  it('commits pending search when category or sort changes', async () => {
    const user = userEvent.setup()
    renderPage()
    const input = screen.getByRole('searchbox', { name: 'Search products' })
    await screen.findByRole('option', { name: 'Audio' })

    fireEvent.change(input, { target: { value: 'phone' } })
    await user.selectOptions(screen.getByRole('combobox', { name: 'Category' }), 'audio')
    await waitFor(() =>
      expect(screen.getByTestId('current-url')).toHaveTextContent(
        '/products?q=phone&category=audio',
      ),
    )

    fireEvent.change(input, { target: { value: 'headphone' } })
    await user.selectOptions(screen.getByRole('combobox', { name: 'Sort by' }), 'desc')
    await waitFor(() =>
      expect(screen.getByTestId('current-url')).toHaveTextContent(
        '/products?q=headphone&category=audio&sortBy=price&order=desc',
      ),
    )
  })

  it('pagination cancels a pending draft and retains the applied search', async () => {
    vi.mocked(getProductsForListing).mockResolvedValue({ ...response, total: 25 })
    renderPage('/products?q=old')
    expect(await screen.findByText('25 products found')).toBeInTheDocument()
    vi.useFakeTimers()
    const input = screen.getByRole('searchbox', { name: 'Search products' })
    fireEvent.change(input, { target: { value: 'new' } })
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?q=old&page=2')
    await act(async () => {
      vi.advanceTimersByTime(400)
    })
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?q=old&page=2')
  })

  it('lets Back and Forward restore URL search state and cancels each pending draft', async () => {
    vi.useFakeTimers()
    renderPage('/products?q=one', createClient(), ['/products', '/products?q=one'])
    const input = screen.getByRole('searchbox', { name: 'Search products' })

    fireEvent.change(input, { target: { value: 'two' } })
    fireEvent.click(screen.getByRole('button', { name: 'History back' }))
    expect(input).toHaveValue('')
    fireEvent.change(input, { target: { value: 'three' } })
    fireEvent.click(screen.getByRole('button', { name: 'History forward' }))
    expect(input).toHaveValue('one')
    await act(async () => {
      vi.advanceTimersByTime(400)
      await Promise.resolve()
    })
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?q=one')
    expect(getProductsForListing).not.toHaveBeenCalledWith(
      expect.objectContaining({ q: 'three' }),
      expect.any(AbortSignal),
    )
  })

  it('cleans up a pending debounce timer when the listing unmounts', async () => {
    vi.useFakeTimers()
    const view = renderPage()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search products' }), {
      target: { value: 'phone' },
    })
    view.unmount()
    await act(async () => {
      vi.advanceTimersByTime(400)
    })
    expect(getProductsForListing).toHaveBeenCalledTimes(1)
  })

  it('keeps debounce behavior stable under React Strict Mode', async () => {
    vi.useFakeTimers()
    renderPage('/products', createClient(), ['/products'], true)
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search products' }), {
      target: { value: 'phone' },
    })
    await act(async () => {
      vi.advanceTimersByTime(400)
      await Promise.resolve()
    })
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?q=phone')
  })

  it('renders pagination boundaries, partial final pages, and correct current totals', async () => {
    vi.mocked(getProductsForListing).mockImplementation(async (state) => ({
      products: state.page === 2 ? [{ ...product, id: 13 }] : [product],
      total: state.q === 'none' ? 0 : 25,
      skip: (state.page - 1) * 12,
      limit: 12,
    }))
    const user = userEvent.setup()
    renderPage()

    expect(await screen.findByText('25 products found')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled()
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('Page 3 of 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
    expect(getProductsForListing).toHaveBeenLastCalledWith(
      { q: '', category: '', sort: null, page: 3 },
      expect.any(AbortSignal),
    )
  })

  it('corrects an out-of-range page with replace semantics', async () => {
    vi.mocked(getProductsForListing).mockResolvedValue({
      products: [product],
      total: 25,
      skip: 96,
      limit: 12,
    })
    const user = userEvent.setup()
    renderPage('/products?page=9', createClient(), ['/products', '/products?page=9'])

    await waitFor(() =>
      expect(screen.getByTestId('current-url')).toHaveTextContent('/products?page=3'),
    )
    await user.click(screen.getByRole('button', { name: 'History back' }))
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products')
  })

  it('aborts an obsolete listing request and does not show cancellation as an error', async () => {
    let obsoleteSignal!: AbortSignal
    let resolveObsolete!: (value: ProductsResponse) => void
    vi.mocked(getProductsForListing)
      .mockImplementationOnce((_state, signal) => {
        obsoleteSignal = signal!
        return new Promise((resolve) => {
          resolveObsolete = resolve
        })
      })
      .mockResolvedValueOnce({ ...response, products: [{ ...product, id: 13 }] })
    const user = userEvent.setup()
    renderPage('/products?q=old')
    await waitFor(() => expect(obsoleteSignal).toBeInstanceOf(AbortSignal))

    const input = screen.getByRole('searchbox', { name: 'Search products' })
    await user.clear(input)
    await user.type(input, 'new')
    await waitFor(() =>
      expect(getProductsForListing).toHaveBeenLastCalledWith(
        { q: 'new', category: '', sort: null, page: 1 },
        expect.any(AbortSignal),
      ),
    )
    expect(obsoleteSignal.aborted).toBe(true)
    expect(await screen.findByText(product.title)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    resolveObsolete(response)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByTestId('current-url')).toHaveTextContent('/products?q=new')
  })
})
