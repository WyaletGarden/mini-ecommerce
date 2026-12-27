import CartProvider from '@/providers/CartProvider'
import { fireEvent, render, screen } from '@testing-library/react'
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import ProductDetailPage from '@/pages/ProductDetailPage'
import { ApiError } from '@/services/api/api-error'
import type { Product } from '@/types/product.types'

const { useProductMock } = vi.hoisted(() => ({ useProductMock: vi.fn() }))
vi.mock('@/hooks/useProduct', () => ({ useProduct: useProductMock }))

const product: Product = {
  id: 7,
  title: 'Test Product',
  description: 'A useful product for testing.',
  category: 'home-goods',
  price: 19.5,
  rating: 4.2,
  stock: 3,
  thumbnail: 'https://example.com/main.jpg',
  images: ['https://example.com/main.jpg', 'https://example.com/side.jpg'],
}

function renderAt(path: string, includeNextProductLink = false) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      {includeNextProductLink && <Link to="/products/8">Open product 8</Link>}
      <Routes>
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/products" element={<h1>Product listing</h1>} />
      </Routes>
    </MemoryRouter>,
    { wrapper: CartProvider },
  )
}

describe('ProductDetailPage', () => {
  beforeEach(() => useProductMock.mockReset())

  it.each([
    '/products/0',
    '/products/-1',
    '/products/abc',
    '/products/1.5',
    '/products/1abc',
    '/products/1e2',
    '/products/9007199254740992',
  ])('rejects invalid route %s without enabling a product request', (path) => {
    useProductMock.mockReturnValue({ isPending: false, isError: false })
    renderAt(path)
    expect(screen.getByRole('heading', { name: 'Invalid product ID' })).toBeInTheDocument()
    expect(useProductMock).toHaveBeenCalledWith(0)
  })

  it('shows the loading skeleton while the product request is pending', () => {
    useProductMock.mockReturnValue({ isPending: true })
    renderAt('/products/7')
    expect(screen.getByRole('status', { name: 'Loading product details' })).toBeInTheDocument()
    expect(useProductMock).toHaveBeenCalledWith(7)
  })

  it('renders product details, stock boundaries, and image selection', () => {
    useProductMock.mockReturnValue({ data: product, isPending: false, isError: false })
    renderAt('/products/7')

    expect(screen.getByRole('heading', { name: 'Test Product' })).toBeInTheDocument()
    expect(screen.getByText('$19.50')).toBeInTheDocument()
    expect(screen.getByText('home-goods')).toBeInTheDocument()
    expect(screen.getByLabelText('Rating 4.2 out of 5')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Rating 4.2 out of 5' })).toBeVisible()
    expect(screen.getByRole('group', { name: 'Product images' })).toBeVisible()
    expect(screen.getByText('3 available')).toBeInTheDocument()
    expect(screen.getByLabelText('Quantity')).toHaveTextContent('1')
    expect(screen.getByRole('button', { name: 'Add to Cart' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
    expect(screen.getByLabelText('Quantity')).toHaveTextContent('3')
    expect(screen.getByRole('button', { name: 'Increase quantity' })).toBeDisabled()

    const secondImage = screen.getByRole('button', { name: 'Show image 2 of 2 for Test Product' })
    fireEvent.click(secondImage)
    expect(secondImage).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: 'Test Product' })).toHaveAttribute(
      'src',
      'https://example.com/side.jpg',
    )
  })

  it('uses a stable fallback when the selected product image fails', () => {
    useProductMock.mockReturnValue({ data: product, isPending: false, isError: false })
    renderAt('/products/7')
    fireEvent.error(screen.getByRole('img', { name: 'Test Product' }))
    expect(
      screen.getByRole('img', { name: 'Image unavailable for Test Product' }),
    ).toBeInTheDocument()
  })

  it('sets zero quantity and disables both controls when out of stock', () => {
    useProductMock.mockReturnValue({
      data: { ...product, stock: 0 },
      isPending: false,
      isError: false,
    })
    renderAt('/products/7')
    expect(screen.getByText('Out of stock')).toBeInTheDocument()
    expect(screen.getByLabelText('Quantity')).toHaveTextContent('0')
    expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Increase quantity' })).toBeDisabled()
  })

  it('preserves valid quantity and selected image across stock changes, and clamps when needed', () => {
    const startingProduct = { ...product, stock: 5 }
    useProductMock.mockReturnValue({ data: startingProduct, isPending: false, isError: false })
    const view = renderAt('/products/7')

    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
    fireEvent.click(screen.getByRole('button', { name: 'Show image 2 of 2 for Test Product' }))

    useProductMock.mockReturnValue({
      data: { ...startingProduct, stock: 8 },
      isPending: false,
      isError: false,
    })
    view.rerender(
      <MemoryRouter initialEntries={['/products/7']}>
        <Routes>
          <Route path="/products/:id" element={<ProductDetailPage />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByLabelText('Quantity')).toHaveTextContent('4')
    expect(screen.getByRole('img', { name: 'Test Product' })).toHaveAttribute(
      'src',
      'https://example.com/side.jpg',
    )

    useProductMock.mockReturnValue({
      data: { ...startingProduct, stock: 2 },
      isPending: false,
      isError: false,
    })
    view.rerender(
      <MemoryRouter initialEntries={['/products/7']}>
        <Routes>
          <Route path="/products/:id" element={<ProductDetailPage />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByLabelText('Quantity')).toHaveTextContent('2')
    expect(screen.getByRole('img', { name: 'Test Product' })).toHaveAttribute(
      'src',
      'https://example.com/side.jpg',
    )
  })

  it('sets zero on stockout and one on restock while keeping gallery selection', () => {
    const startingProduct = { ...product, stock: 4 }
    useProductMock.mockReturnValue({ data: startingProduct, isPending: false, isError: false })
    const view = renderAt('/products/7')
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
    fireEvent.click(screen.getByRole('button', { name: 'Show image 2 of 2 for Test Product' }))

    for (const stock of [0, 4]) {
      useProductMock.mockReturnValue({
        data: { ...startingProduct, stock },
        isPending: false,
        isError: false,
      })
      view.rerender(
        <MemoryRouter initialEntries={['/products/7']}>
          <Routes>
            <Route path="/products/:id" element={<ProductDetailPage />} />
          </Routes>
        </MemoryRouter>,
      )
      expect(screen.getByLabelText('Quantity')).toHaveTextContent(stock === 0 ? '0' : '1')
      expect(screen.getByRole('img', { name: 'Test Product' })).toHaveAttribute(
        'src',
        'https://example.com/side.jpg',
      )
    }
  })

  it('preserves quantity and selects a valid image when image data changes', () => {
    useProductMock.mockReturnValue({ data: product, isPending: false, isError: false })
    const view = renderAt('/products/7')
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
    fireEvent.click(screen.getByRole('button', { name: 'Show image 2 of 2 for Test Product' }))

    const updatedProduct = {
      ...product,
      thumbnail: 'https://example.com/new.jpg',
      images: ['https://example.com/new.jpg', 'https://example.com/new-side.jpg'],
    }
    useProductMock.mockReturnValue({ data: updatedProduct, isPending: false, isError: false })
    view.rerender(
      <MemoryRouter initialEntries={['/products/7']}>
        <Routes>
          <Route path="/products/:id" element={<ProductDetailPage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByLabelText('Quantity')).toHaveTextContent('2')
    expect(screen.getByRole('img', { name: 'Test Product' })).toHaveAttribute(
      'src',
      'https://example.com/new.jpg',
    )
  })

  it('resets quantity and selected image when the product ID changes', () => {
    useProductMock.mockImplementation((id: number) => ({
      data: { ...product, id, stock: 4 },
      isPending: false,
      isError: false,
    }))
    renderAt('/products/7', true)
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
    fireEvent.click(screen.getByRole('button', { name: 'Show image 2 of 2 for Test Product' }))
    fireEvent.click(screen.getByRole('link', { name: 'Open product 8' }))

    expect(screen.getByLabelText('Quantity')).toHaveTextContent('1')
    expect(screen.getByRole('img', { name: 'Test Product' })).toHaveAttribute(
      'src',
      'https://example.com/main.jpg',
    )
  })

  it('shows a distinct not-found state for HTTP 404', () => {
    useProductMock.mockReturnValue({
      isPending: false,
      isError: true,
      error: new ApiError('internal detail', { kind: 'http', status: 404 }),
      refetch: vi.fn(),
    })
    renderAt('/products/7')
    expect(screen.getByRole('heading', { name: 'Product not found' })).toBeInTheDocument()
    expect(screen.queryByText('internal detail')).not.toBeInTheDocument()
  })

  it('offers retry for recoverable errors without exposing technical details', () => {
    const refetch = vi.fn()
    useProductMock.mockReturnValue({
      isPending: false,
      isError: true,
      error: new Error('private technical detail'),
      isFetching: false,
      refetch,
    })
    renderAt('/products/7')
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(refetch).toHaveBeenCalledOnce()
    expect(screen.queryByText('private technical detail')).not.toBeInTheDocument()
  })

  it('provides a reliable product listing link', () => {
    useProductMock.mockReturnValue({ data: product, isPending: false, isError: false })
    renderAt('/products/7')
    fireEvent.click(screen.getByRole('link', { name: 'Back to products' }))
    expect(screen.getByRole('heading', { name: 'Product listing' })).toBeInTheDocument()
  })
})
