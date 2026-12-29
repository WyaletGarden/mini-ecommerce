import CartProvider from '@/providers/CartProvider'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { Route, Routes, useNavigate } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import Input from '@/components/ui/Input'
import LoadingState from '@/components/ui/LoadingState'
import Select from '@/components/ui/Select'
import Spinner from '@/components/ui/Spinner'
import Skeleton from '@/components/ui/Skeleton'
import Header from '@/components/common/Header'
import Footer from '@/components/common/Footer'
import MainLayout from '@/layouts/MainLayout'
import ProductCard from '@/components/product/ProductCard'
import ProductGrid from '@/components/product/ProductGrid'
import ProductCardSkeleton from '@/components/product/ProductCardSkeleton'
import type { Product } from '@/types/product.types'

const product: Product = {
  id: 7,
  title: 'A carefully made everyday product',
  description: 'A useful product.',
  category: 'home',
  price: 19.99,
  rating: 0,
  stock: 0,
  thumbnail: 'https://example.test/product.jpg',
  images: [],
}

function HistoryControls() {
  const navigate = useNavigate()
  return (
    <div>
      <button type="button" onClick={() => navigate(-1)}>
        Go back
      </button>
      <button type="button" onClick={() => navigate(1)}>
        Go forward
      </button>
    </div>
  )
}

describe('core UI components', () => {
  it('uses native button semantics, default type, and supports activation', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveAttribute('type', 'button')
    await user.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('disables a loading button and communicates its busy state', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button isLoading loadingText="Saving" onClick={onClick}>
        Submit
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Saving' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toHaveTextContent('Saving')
    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('keeps a disabled button inactive', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Unavailable
      </Button>,
    )
    await user.click(screen.getByRole('button', { name: 'Unavailable' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('associates input label, helper text, and error', () => {
    render(
      <Input
        label="Email"
        type="email"
        helperText="Use your account email"
        error="Email is invalid"
      />,
    )
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Use your account email Email is invalid')
  })

  it('preserves disabled and required input semantics', () => {
    render(<Input label="Email" required disabled />)
    expect(screen.getByRole('textbox', { name: /email/i })).toBeRequired()
    expect(screen.getByRole('textbox', { name: /email/i })).toBeDisabled()
  })

  it('renders and updates a labeled native select', async () => {
    const user = userEvent.setup()
    render(
      <Select label="Category" defaultValue="all">
        <option value="all">All</option>
        <option value="home">Home</option>
      </Select>,
    )
    const select = screen.getByRole('combobox', { name: 'Category' })
    await user.selectOptions(select, 'home')
    expect(select).toHaveValue('home')
  })

  it('associates select helper and error text and preserves disabled state', () => {
    render(
      <Select label="Category" helperText="Choose one" error="Unavailable" disabled>
        <option>Home</option>
      </Select>,
    )
    const select = screen.getByRole('combobox', { name: /category/i })
    expect(select).toBeDisabled()
    expect(select).toHaveAttribute('aria-invalid', 'true')
    expect(select).toHaveAccessibleDescription('Choose one Unavailable')
  })

  it('renders badge content', () => {
    render(<Badge variant="success">In stock</Badge>)
    expect(screen.getByText('In stock')).toBeInTheDocument()
  })

  it.each(['neutral', 'success', 'warning', 'error', 'info'] as const)(
    'renders the %s badge variant content',
    (variant) => {
      render(<Badge variant={variant}>{variant} status</Badge>)
      expect(screen.getByText(`${variant} status`)).toBeInTheDocument()
    },
  )
})

describe('feedback components', () => {
  it('announces a loading state', () => {
    render(<LoadingState message="Loading products" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading products')
  })

  it('offers retry only when a callback is given and invokes it', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(<ErrorState message="Please try later" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    rerender(<ErrorState message="Please try later" onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Please try later')
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('renders empty state description and optional action', () => {
    render(
      <EmptyState
        title="No items"
        description="Check back later"
        action={<button>Browse</button>}
      />,
    )
    expect(screen.getByRole('heading', { name: 'No items' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Browse' })).toBeInTheDocument()
  })

  it('omits optional empty state content when not supplied', () => {
    render(<EmptyState title="Nothing here" />)
    expect(screen.getByRole('heading', { name: 'Nothing here' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('keeps spinner accessible and skeleton decorative', () => {
    render(
      <>
        <LoadingState />
        <Skeleton className="h-4 w-12" />
      </>,
    )
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(document.querySelector('[aria-hidden="true"]')).toBeInTheDocument()
  })

  it('exposes a standalone spinner as a named status and supports decorative mode', () => {
    const { rerender } = render(<Spinner label="Loading inventory" />)
    expect(screen.getByRole('status', { name: 'Loading inventory' })).toBeInTheDocument()
    rerender(<Spinner decorative />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

describe('layout and navigation', () => {
  it('renders skip link, nested page, and footer in the shared layout', () => {
    render(
      <MemoryRouter initialEntries={['/fixture']}>
        <Routes>
          <Route
            element={
              <CartProvider>
                <MainLayout />
              </CartProvider>
            }
          >
            <Route path="/fixture" element={<h1>Nested route fixture</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    )
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content')
    expect(screen.getByRole('heading', { name: 'Nested route fixture' })).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('shows desktop route links and toggles mobile navigation accessibly', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products']}>
        <Header cartCount={2} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /products/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: 'Products' })[0]).toHaveAttribute(
      'aria-current',
      'page',
    )
    const toggle = screen.getByRole('button', { name: 'Open navigation menu' })
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible()
    const mobileNavigation = screen.getByRole('navigation', { name: 'Mobile navigation' })
    await user.click(within(mobileNavigation).getByRole('link', { name: /cart/i }))
    expect(mobileNavigation).toHaveAttribute('hidden')
  })

  it('returns focus to the menu trigger on Escape', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    )
    const trigger = screen.getByRole('button', { name: 'Open navigation menu' })
    await user.click(trigger)
    await user.tab()
    expect(
      within(screen.getByRole('navigation', { name: 'Mobile navigation' })).getByRole('link', {
        name: 'Products',
      }),
    ).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('renders footer navigation', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    )
    expect(screen.getByRole('navigation', { name: 'Footer navigation' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('href', '/products')
    expect(screen.getByRole('link', { name: 'Cart' })).toHaveAttribute('href', '/cart')
  })

  it('closes mobile navigation after brand and browser history navigation', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products', '/cart']} initialIndex={1}>
        <Header />
        <HistoryControls />
        <Routes>
          <Route path="/products" element={<h1>Products route</h1>} />
          <Route path="/cart" element={<h1>Cart route</h1>} />
        </Routes>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }))
    await user.click(screen.getByRole('button', { name: 'Go back' }))
    expect(screen.getByRole('heading', { name: 'Products route' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open navigation menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }))
    await user.click(screen.getByRole('button', { name: 'Go forward' }))
    expect(screen.getByRole('heading', { name: 'Cart route' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open navigation menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }))
    await user.click(screen.getByRole('link', { name: 'NovaStore' }))
    expect(screen.getByRole('heading', { name: 'Products route' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open navigation menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })
})

describe('product presentation', () => {
  it('adds one unit from a card and respects remaining cart stock', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <CartProvider>
          <MainLayout />
          <ProductCard product={{ ...product, stock: 2 }} />
        </CartProvider>
      </MemoryRouter>,
    )
    const add = screen.getByRole('button', { name: 'Add ' + product.title + ' to cart' })
    await user.click(add)
    expect(screen.getByRole('link', { name: 'Cart, 1 item' })).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent('Added 1 × ' + product.title)
    await user.click(add)
    expect(add).toBeDisabled()
    expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toBeVisible()
  })

  it('renders price, zero rating, stock, and detail link', () => {
    render(
      <MemoryRouter>
        <ProductCard product={product} />
      </MemoryRouter>,
    )
    expect(screen.getByText('$19.99')).toBeInTheDocument()
    expect(screen.getByLabelText('Rating 0.0 out of 5')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Rating 0.0 out of 5' })).toBeVisible()
    expect(screen.getByText('Out of stock')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: `View ${product.title}` })).toHaveAttribute(
      'href',
      '/products/7',
    )
  })

  it('shows in-stock status for a positive stock quantity', () => {
    render(
      <MemoryRouter>
        <ProductCard product={{ ...product, stock: 1, rating: 4.5 }} />
      </MemoryRouter>,
    )
    expect(screen.getByText('In stock')).toBeInTheDocument()
    expect(screen.getByLabelText('Rating 4.5 out of 5')).toBeInTheDocument()
  })

  it('handles image failures with an accessible fallback', () => {
    render(
      <MemoryRouter>
        <ProductCard product={product} />
      </MemoryRouter>,
    )
    fireEvent.error(screen.getByRole('img', { name: product.title }))
    expect(
      screen.getByRole('img', { name: `Image unavailable for ${product.title}` }),
    ).toBeInTheDocument()
  })

  it('shows the fallback when the thumbnail is missing', () => {
    render(
      <MemoryRouter>
        <ProductCard product={{ ...product, thumbnail: '' }} />
      </MemoryRouter>,
    )
    expect(
      screen.getByRole('img', { name: `Image unavailable for ${product.title}` }),
    ).toBeInTheDocument()
  })

  it('renders product grid and useful empty state', () => {
    const { rerender } = render(
      <MemoryRouter>
        <ProductGrid products={[product]} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: `View ${product.title}` })).toBeInTheDocument()
    rerender(
      <MemoryRouter>
        <ProductGrid products={[]} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'No products found' })).toBeInTheDocument()
  })

  it('renders a decorative product skeleton', () => {
    render(<ProductCardSkeleton />)
    expect(document.querySelector('[aria-hidden="true"]')).toBeInTheDocument()
  })
})
