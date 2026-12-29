import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useLayoutEffect } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useNavigate, type NavigateFunction } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '@/App'
import { productKeys } from '@/constants/query-keys'
import { useCart } from '@/hooks/useCart'
import CartProvider from '@/providers/CartProvider'
import { cartKey } from '@/services/cart-storage'
import { DEFAULT_PRODUCT_LISTING_STATE } from '@/utils/product-listing-state'

const get = vi.hoisted(() => vi.fn())
vi.mock('@/services/api/axios-instance', () => ({ apiClient: { get } }))

const original = {
  id: 1,
  title: 'Notebook',
  price: 10,
  stock: 5,
  description: 'Paper',
  category: 'office',
  rating: 4,
  images: [],
  thumbnail: 'https://example.org/book',
}
const soldOut = { ...original, price: 12, stock: 0 }
const collection = (...products: (typeof original)[]) => ({
  products,
  total: products.length,
  limit: 12,
  skip: 0,
})
let product: typeof original
let client: QueryClient
let cart: ReturnType<typeof useCart>
let navigate: NavigateFunction

function Driver() {
  const value = useCart()
  const route = useNavigate()
  useLayoutEffect(() => {
    cart = value
    navigate = route
  }, [value, route])
  return null
}

function mount(path = '/products') {
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <CartProvider>
          <Driver />
          <App />
        </CartProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}
const go = (path: string) =>
  act(() => {
    void navigate(path)
  })
const button = (name: string) => screen.getByRole('button', { name })
const addOld = (quantity = 1) =>
  act(() => cart.dispatch({ type: 'add', product: original, quantity }))
const saved = () => JSON.parse(localStorage.getItem(cartKey) ?? '{"items":[]}').items

beforeEach(() => {
  localStorage.clear()
  client = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: false } } })
  product = original
  get.mockImplementation(async (url: string) => ({
    data:
      url === '/products/categories' ? [] : url === '/products/1' ? product : collection(product),
  }))
})
afterEach(() => {
  cleanup()
  client.clear()
  localStorage.clear()
})

it('keeps checkout facts on a warm catalog after removing the unavailable line', async () => {
  mount()
  fireEvent.click(await screen.findByRole('link', { name: 'View Notebook' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Add to Cart' }))
  fireEvent.click(screen.getByRole('link', { name: 'View cart' }))
  product = soldOut
  fireEvent.click(button('Checkout'))
  expect(await screen.findByRole('alert')).toHaveTextContent('Out of stock: Notebook')
  fireEvent.click(screen.getByRole('link', { name: 'Back to cart' }))
  expect(button('Checkout')).toBeDisabled()
  fireEvent.click(button('Remove Notebook'))
  fireEvent.click(screen.getByRole('link', { name: 'Continue Shopping' }))
  expect(screen.getByText('$12.00')).toBeVisible()
  expect(screen.getByText('Out of stock')).toBeVisible()
  expect(button('Add Notebook to cart')).toBeDisabled()
  addOld()
  expect(cart.items).toEqual([])
  expect(saved()).toEqual([])
})

it('guards the warm detail and actual dispatch after a newer price-sorted listing', async () => {
  mount('/products/1')
  await screen.findByText('$10.00')
  product = soldOut
  go('/products')
  await screen.findByText('Out of stock')
  fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'asc' } })
  fireEvent.click(await screen.findByRole('link', { name: 'View Notebook' }))
  expect(screen.getByText('$12.00')).toBeVisible()
  expect(screen.getByText('0 available')).toBeVisible()
  expect(button('Add to Cart')).toBeDisabled()
  expect(button('Increase quantity')).toBeDisabled()
  addOld()
  expect(cart.items).toEqual([])
  expect(saved()).toEqual([])
})

it('rejects a stale action without a line, including after synthetic cache writes', async () => {
  product = soldOut
  mount()
  await screen.findByText('Out of stock')
  act(() =>
    client.setQueryData(productKeys.listing(DEFAULT_PRODUCT_LISTING_STATE), collection(original)),
  )
  addOld()
  expect(cart.items).toEqual([])
  expect(saved()).toEqual([])
  expect(screen.getByText('$12.00')).toBeVisible()
})

it('formats policy amounts in both hero variants, the header and cart', async () => {
  mount()
  await screen.findByText('$10.00')
  expect(screen.getByText(/Free shipping on orders/)).toHaveTextContent('$100.00')
  expect(screen.getByText(/Free shipping from/)).toHaveTextContent('$100.00')
  const caps = screen.getAllByText(/Save 10%/)
  expect(caps).toHaveLength(2)
  for (const cap of caps) expect(cap).toHaveTextContent('10% up to $20.00')
  fireEvent.click(button('Add Notebook to cart'))
  go('/cart')
  expect(screen.getByText(/before discounts/)).toHaveTextContent('$100.00')
})

it('uses the visible Search button as its name and submits the header form', async () => {
  mount('/cart')
  const submit = button('Search')
  expect(submit).toHaveTextContent(/^Search$/)
  expect(submit).not.toHaveAttribute('aria-label')
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search catalog' }), {
    target: { value: 'book' },
  })
  fireEvent.click(submit)
  expect(await screen.findByRole('searchbox', { name: 'Search products' })).toHaveValue('book')
  await waitFor(() =>
    expect(get).toHaveBeenCalledWith(
      '/products/search',
      expect.objectContaining({
        params: expect.objectContaining({ q: 'book' }),
      }),
    ),
  )
})

function pending<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

it('applies a newer detail across listing keys, clamps a line and reopens only after restock', async () => {
  mount()
  await screen.findByText('$10.00')
  addOld(4)
  product = { ...original, price: 15, stock: 2 }
  go('/products/1')
  await screen.findByText('2 available')
  expect(cart.items).toMatchObject([{ price: 15, stock: 2, quantity: 2 }])
  expect(button('Add to Cart')).toBeDisabled()
  go('/products')
  expect(screen.getByText('$15.00')).toBeVisible()
  expect(button('Add Notebook to cart')).toBeDisabled()
  addOld()
  expect(saved()).toMatchObject([{ quantity: 2 }])
  product = soldOut
  go('/products?q=book')
  await screen.findByText('Out of stock')
  go('/cart')
  expect(button('Increase quantity for Notebook')).toBeDisabled()
  fireEvent.click(button('Remove Notebook'))
  go('/products')
  expect(screen.getByText('Out of stock')).toBeVisible()
  product = { ...original, stock: 4, price: 13 }
  go('/products?sortBy=price&order=desc')
  await screen.findByText('$13.00')
  go('/products/1')
  expect(screen.getByText('4 available')).toBeVisible()
  expect(button('Add to Cart')).toBeEnabled()
  addOld(3)
  addOld(2)
  expect(saved()).toMatchObject([{ quantity: 3, price: 13 }])
  addOld()
  expect(cart.items).toMatchObject([{ quantity: 4, stock: 4, price: 13 }])
  expect(button('Add to Cart')).toBeDisabled()
})

it('orders reads by start per ID when an older search finishes last', async () => {
  mount('/cart')
  const late = pending<ReturnType<typeof collection>>()
  const request = client.fetchQuery({
    queryKey: productKeys.search('book'),
    queryFn: () => late.promise,
  })
  const second = { ...original, id: 2, price: 7 }
  await act(async () => {
    await client.fetchQuery({ queryKey: productKeys.detail(1), queryFn: async () => soldOut })
    late.resolve(collection(original, second))
    await request
  })
  addOld()
  expect(cart.items).toEqual([])
  act(() => cart.dispatch({ type: 'add', product: { ...second, price: 1 }, quantity: 1 }))
  expect(saved()).toMatchObject([{ productId: 2, price: 7 }])
})

it('keeps valid stock and price through cancellation, failure, malformed and mismatched reads', async () => {
  product = { ...original, price: 18, stock: 2 }
  mount()
  await screen.findByText('$18.00')
  const deferred = pending<typeof original>()
  const key = productKeys.detail(1)
  await act(async () => {
    const req = client
      .fetchQuery({ queryKey: key, queryFn: () => deferred.promise })
      .catch(() => null)
    await client.cancelQueries({ queryKey: key })
    deferred.resolve(soldOut)
    expect(await req).toBeNull()
    await expect(
      client.fetchQuery({
        queryKey: key,
        queryFn: async () => {
          throw Error('offline')
        },
      }),
    ).rejects.toThrow('offline')
    for (const invalid of [
      { ...soldOut, id: 9 },
      { ...soldOut, price: -1 },
    ]) {
      await client.fetchQuery({ queryKey: key, staleTime: 0, queryFn: async () => invalid })
    }
    client.setQueryData(productKeys.list(), collection(soldOut), { updatedAt: Date.now() + 100000 })
  })
  expect(button('Add Notebook to cart')).toBeEnabled()
  addOld(3)
  expect(cart.items).toEqual([])
  addOld(2)
  expect(saved()).toMatchObject([{ quantity: 2, price: 18, stock: 2 }])
})

it('protects pending sorted pages and refetches global membership without changing unrelated filters', async () => {
  mount('/cart')
  const page1 = productKeys.listing({
    ...DEFAULT_PRODUCT_LISTING_STATE,
    sort: { sortBy: 'price', order: 'asc' },
  })
  const page2 = productKeys.listing({
    ...DEFAULT_PRODUCT_LISTING_STATE,
    page: 2,
    sort: { sortBy: 'price', order: 'asc' },
  })
  const unrelated = productKeys.byCategory('phones')
  const other = { ...original, id: 2, price: 20, title: 'Pen' }
  const first = { ...collection(original), total: 13 }
  const second = { ...collection(other), total: 13, skip: 12, limit: 1 }
  await act(async () => {
    await client.fetchQuery({ queryKey: page1, queryFn: async () => first })
    await client.fetchQuery({ queryKey: page2, queryFn: async () => second })
    await client.fetchQuery({ queryKey: unrelated, queryFn: async () => collection() })
    await client.fetchQuery({
      queryKey: productKeys.detail(1),
      queryFn: async () => ({ ...soldOut, price: 30 }),
    })
  })
  expect(client.getQueryState(page1)?.isInvalidated).toBe(true)
  expect(client.getQueryState(page2)?.isInvalidated).toBe(true)
  expect(client.getQueryState(unrelated)?.isInvalidated).toBe(false)
  expect(client.getQueryData(unrelated)).toEqual(collection())
  expect(client.getQueryData(page2)).toEqual(second)
  const refresh = pending<{ data: typeof first }>()
  get.mockReturnValueOnce({ data: [] }).mockReturnValueOnce(refresh.promise)
  go('/products?sortBy=price&order=asc')
  await screen.findByText(/Updating products/)
  expect(screen.getByText('$30.00')).toBeVisible()
  expect(button('Add Notebook to cart')).toBeDisabled()
  addOld()
  expect(saved()).toEqual([])
  const moved = { ...first, products: [other] }
  await act(async () => refresh.resolve({ data: moved }))
  await screen.findByRole('link', { name: 'View Pen' })
  expect(client.getQueryData(page1)).toEqual(moved)
  expect(screen.getByText('13 products found')).toBeVisible()
  expect(get).toHaveBeenCalledTimes(2)
})

it('does not let an older checkout batch overwrite a later successful product observation', async () => {
  mount('/cart')
  const finish = cart.beginCheckoutCheck()
  await act(async () => {
    await client.fetchQuery({
      queryKey: productKeys.byCategory('office'),
      queryFn: async () => collection(soldOut),
    })
    finish([original])
  })
  addOld()
  expect(cart.items).toEqual([])
  expect(saved()).toEqual([])
})

it('guards a previously viewed product even if it is off the combined result page', async () => {
  mount('/products/1')
  await screen.findByText('$10.00')
  const other = { ...original, id: 2, title: 'Other book', price: 1 }
  get.mockImplementation(async (path: string) => ({
    data:
      path === '/products/categories'
        ? [{ slug: 'office', name: 'Office', url: 'https://example.org/office' }]
        : collection(other, { ...soldOut, category: 'other' }),
  }))
  go('/products?q=book&category=office&sortBy=price&order=asc')
  await screen.findByRole('link', { name: 'View Other book' })
  expect(screen.getByText('1 product found')).toBeVisible()
  go('/products/1')
  expect(button('Add to Cart')).toBeDisabled()
  expect(screen.getByText('$12.00')).toBeVisible()
})

it('refreshes an older sorted response even when the repriced item was on another page', async () => {
  mount('/cart')
  const sorted = productKeys.list({ sortBy: 'price', order: 'asc', skip: 12 })
  const delayed = pending<ReturnType<typeof collection>>()
  await act(async () => {
    await client.fetchQuery({ queryKey: productKeys.detail(1), queryFn: async () => original })
    const older = client.fetchQuery({ queryKey: sorted, queryFn: () => delayed.promise })
    await client.fetchQuery({
      queryKey: productKeys.search('book'),
      queryFn: async () => collection(soldOut),
    })
    delayed.resolve({ ...collection({ ...original, id: 2 }), total: 13, skip: 12 })
    await older
  })
  expect(client.getQueryState(sorted)?.isInvalidated).toBe(true)
  addOld()
  expect(saved()).toEqual([])
})

it('keeps a stockout while a cached copy remains and releases it after eviction', async () => {
  mount('/cart')
  await act(async () => {
    await client.fetchQuery({
      queryKey: productKeys.list(),
      queryFn: async () => collection(original),
    })
    await client.fetchQuery({ queryKey: productKeys.detail(1), queryFn: async () => soldOut })
    client.removeQueries({ queryKey: productKeys.detail(1) })
  })
  addOld()
  expect(saved()).toEqual([])
  act(() => client.removeQueries({ queryKey: productKeys.list() }))
  expect(cart.known?.size).toBe(0)
})
