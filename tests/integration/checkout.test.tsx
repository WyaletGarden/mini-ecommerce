import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { StrictMode, useLayoutEffect } from 'react'
import { MemoryRouter, useLocation, useNavigate, type NavigateFunction } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { productKeys } from '@/constants/query-keys'
import { useCart } from '@/hooks/useCart'
import CartProvider from '@/providers/CartProvider'
import { orderSchema } from '@/schemas/order.schema'
import { ApiError } from '@/services/api/api-error'
import { cartKey } from '@/services/cart-storage'
import { createOrder } from '@/utils/order'

const get = vi.hoisted(() => vi.fn())
vi.mock('@/services/api/axios-instance', () => ({ apiClient: { get } }))
vi.mock('@/pages/ProductListPage', () => ({ default: () => <h1>Listing</h1> }))

const product = {
  id: 3,
  title: 'Notebook',
  price: 2.35,
  stock: 5,
  thumbnail: 'https://example.org/book',
  category: 'paper',
  images: [],
  description: '',
  rating: 4,
}
const other = { ...product, id: 8, title: 'Pencil', price: 1.005 }
const item = { ...product, productId: 3, quantity: 2 }
const saved = (items: unknown[]) => JSON.stringify({ version: 1, items })
const storage = { getItem: vi.fn(), setItem: vi.fn() }

function pendingProduct() {
  type Response = { data: typeof product }
  let resolve!: (response: Response) => void
  const promise = new Promise<Response>((complete) => {
    resolve = complete
  })
  return { promise, resolve }
}

let client: QueryClient
let dispatch: ReturnType<typeof useCart>['dispatch']
let navigate: NavigateFunction
let location: ReturnType<typeof useLocation>

function Driver() {
  const cart = useCart()
  const go = useNavigate()
  const route = useLocation()
  useLayoutEffect(() => {
    dispatch = cart.dispatch
    navigate = go
    location = route
  }, [cart.dispatch, go, route])
  return null
}

function mount(pathname = '/checkout', state?: unknown) {
  return render(
    <StrictMode>
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[{ pathname, state }]}>
          <CartProvider>
            <Driver />
            <App />
          </CartProvider>
        </MemoryRouter>
      </QueryClientProvider>
    </StrictMode>,
  )
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal('localStorage', storage)
  storage.getItem.mockReturnValue(saved([item]))
  get.mockImplementation(async (path: string) => ({
    data: path === '/products/3' ? product : other,
  }))
  client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } })
})
afterEach(() => {
  cleanup()
  client.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const button = (name: string) => screen.getByRole('button', { name })
const click = (name: string) => fireEvent.click(button(name))
const heading = (name: string) => screen.findByRole('heading', { name })
const field = (name: string) => screen.getByRole('textbox', { name })
const enter = (name: string, value: string) => fireEvent.change(field(name), { target: { value } })
const ready = () => waitFor(() => expect(button('Review order')).toBeEnabled())
function fill() {
  enter('Full name', '  Ánh  ')
  enter('Phone number', ' +84 123-456-789 ')
  enter('Email', 'shopper@example.org')
  enter('Shipping address', '  北区 12  ')
}
async function review() {
  await ready()
  fill()
  click('Review order')
  await heading('Review your order')
}

function expectPrices(subtotal: string, total: string, shipping = '$5.00') {
  expect(screen.getByText('Subtotal').nextElementSibling?.textContent).toBe(subtotal)
  expect(screen.getByText('Shipping').nextElementSibling?.textContent).toBe(shipping)
  expect(screen.getByText('Total').nextElementSibling?.textContent).toBe(total)
}

describe('checkout entry', () => {
  it('charges shipping only and shows no negative zero for free merchandise with a code', async () => {
    storage.getItem.mockReturnValue(saved([{ ...item, price: 0 }]))
    get.mockResolvedValue({ data: { ...product, price: 0 } })
    mount('/cart')
    enter('Discount code', 'JUNIOR10')
    click('Apply')
    expect(screen.getByText('Discount (JUNIOR10)').nextElementSibling?.textContent).toBe('$0.00')
    click('Checkout')
    await review()
    expectPrices('$0.00', '$5.00')
    click('Confirm order')
    await heading('Order confirmed')
    expectPrices('$0.00', '$5.00')
  })

  it('waits for the synchronous cart restore and guards direct empty access', () => {
    storage.getItem.mockReturnValue(null)
    mount()
    expect(storage.getItem).toHaveBeenCalledWith(cartKey)
    expect(screen.getByText('Your cart is empty')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Continue Shopping' })).toHaveAttribute(
      'href',
      '/products',
    )
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(get).not.toHaveBeenCalled()
  })

  it('keeps partial cart recovery protected on both routes until explicit replacement', async () => {
    storage.getItem.mockReturnValue(saved([item, {}]))
    mount('/cart')
    expect(button('Checkout')).toBeDisabled()
    act(() => void navigate('/checkout'))
    expect(screen.getByText('Saved cart needs attention')).toBeVisible()
    expect(storage.setItem).not.toHaveBeenCalled()
    expect(get).not.toHaveBeenCalled()
    click('Replace saved cart with current cart')
    await ready()
    expect(storage.setItem).toHaveBeenCalledTimes(1)
    expect(get).toHaveBeenCalledTimes(1)
  })

  it('blocks unavailable carts and offers a route back to remove the item', async () => {
    storage.getItem.mockReturnValue(saved([{ ...item, stock: 0 }]))
    mount('/cart')
    expect(button('Checkout')).toBeDisabled()
    act(() => void navigate('/checkout'))
    expect(await screen.findByRole('alert')).toHaveTextContent(/unavailable or invalid/)
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(button('Review order')).toBeDisabled()
    expect(screen.getByRole('link', { name: 'Back to cart' })).toHaveAttribute('href', '/cart')
    expect(get).not.toHaveBeenCalled()
  })

  it('checks each ID once on cart navigation despite warm caches, and reconciles stock and price', async () => {
    client.setQueryData(productKeys.detail(3), product)
    storage.getItem.mockReturnValue(saved([item, { ...other, productId: 8, quantity: 1 }]))
    get.mockResolvedValueOnce({ data: { ...product, price: 3, stock: 1 } })
    mount('/cart')
    click('Checkout')
    await ready()
    expect(get.mock.calls.map(([path]) => path)).toEqual(['/products/3', '/products/8'])
    expect(get).toHaveBeenCalledWith('/products/3', {
      signal: expect.any(AbortSignal),
      params: { _: expect.any(Number) },
    })
    expect(screen.getByRole('alert')).toHaveTextContent(
      /quantity reduced to 1.*price of Notebook changed/,
    )
    expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toBeVisible()
    expectPrices('$4.01', '$9.01')
    expect(storage.setItem).toHaveBeenCalledTimes(1)
  })

  it('reconciles successful siblings when a request fails, then retries without losing entries', async () => {
    storage.getItem.mockReturnValue(saved([item, { ...other, productId: 8, quantity: 1 }]))
    get
      .mockResolvedValueOnce({ data: { ...product, price: 5 } })
      .mockRejectedValueOnce(Error('offline'))
    mount()
    expect(await screen.findByRole('alert')).toHaveTextContent(/Could not verify Pencil/)
    expect(button('Review order')).toBeDisabled()
    expectPrices('$11.01', '$16.01')
    fill()
    click('Retry product check')
    await ready()
    expect(field('Full name')).toHaveValue('  Ánh  ')
    expect(get).toHaveBeenCalledTimes(4)
  })
})

describe('shipping and review', () => {
  it('describes errors, focuses the first invalid field, corrects and normalizes all four fields', async () => {
    mount()
    await ready()
    expect(screen.getAllByRole('textbox')).toHaveLength(4)
    enter('Full name', '  ')
    enter('Email', 'bad')
    enter('Phone number', '123')
    click('Review order')
    await waitFor(() => expect(field('Full name')).toHaveFocus())
    for (const input of screen.getAllByRole('textbox')) {
      expect(input).toBeRequired()
      expect(input).toHaveAttribute('aria-invalid', 'true')
      expect(input).toHaveAccessibleDescription(/Enter|Use/)
    }
    await review()
    expect(await heading('Review your order')).toHaveFocus()
    for (const text of ['Ánh', 'shopper@example.org', '+84 123-456-789', '北区 12']) {
      expect(screen.getByText(text).textContent).toBe(text)
    }
    expect(screen.getByText('2 × $2.35')).toBeVisible()
    expectPrices('$4.70', '$9.70')
    click('Edit shipping information')
    expect(await heading('Shipping information')).toHaveFocus()
    expect(field('Full name')).toHaveValue('Ánh')
    expect(field('Shipping address')).toHaveValue('北区 12')
    enter('Shipping address', 'New sample address')
    click('Review order')
    expect(await screen.findByText('New sample address')).toBeVisible()
    expect(get).toHaveBeenCalledTimes(1)
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it('invalidates the review on an external price change, even if the old price returns', async () => {
    mount()
    await review()
    act(() => {
      dispatch({ type: 'reconcile', products: [{ ...product, price: 12 }] })
      dispatch({ type: 'reconcile', products: [product] })
    })
    expect(screen.queryByRole('button', { name: 'Confirm order' })).toBeNull()
    expect(screen.getByRole('alert')).toHaveTextContent('Your cart changed')
    expect(field('Full name')).toHaveValue('Ánh')
  })
})

describe('confirmation checks', () => {
  it('applies a cart code once and reprices shipping and discount through review and receipt', async () => {
    mount('/cart')
    expectPrices('$4.70', '$9.70')
    enter('Discount code', 'INVALID')
    click('Apply')
    expect(field('Discount code')).toHaveAccessibleDescription(/invalid/i)
    expectPrices('$4.70', '$9.70')
    enter('Discount code', 'JUNIOR10')
    click('Apply')
    expectPrices('$4.70', '$9.23')
    click('Remove code')
    expectPrices('$4.70', '$9.70')
    enter('Discount code', 'JUNIOR10')
    click('Apply')
    click('Checkout')
    await review()
    expectPrices('$4.70', '$9.23')
    get.mockResolvedValue({ data: { ...product, price: 50 } })
    click('Confirm order')
    expect(await screen.findByRole('alert')).toHaveTextContent(/price of Notebook changed/)
    expectPrices('$100.00', '$90.00', '$0.00')
    click('Review order')
    await heading('Review your order')
    expectPrices('$100.00', '$90.00', '$0.00')
    click('Confirm order')
    await heading('Order confirmed')
    expectPrices('$100.00', '$90.00', '$0.00')
    expect(location.state).toMatchObject({
      coupon: 'JUNIOR10',
      discountCents: 1000,
      shippingCents: 0,
      totalCents: 9000,
    })
    act(() => dispatch({ type: 'add', product, quantity: 2 }))
    act(() => void navigate('/cart'))
    // The coupon cleared, but the last confirmed unit price is still $50.00.
    expect(screen.queryByText('Discount (JUNIOR10)')).toBeNull()
    expectPrices('$100.00', '$100.00', '$0.00')
  })

  it('ignores a trailing double click from the review step', async () => {
    mount()
    await review()
    fireEvent.click(button('Confirm order'), { detail: 2 })
    expect(get).toHaveBeenCalledTimes(1)
    expect(button('Confirm order')).toBeEnabled()
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it('rejects a queued adjustment arriving as the final response resolves', async () => {
    mount()
    await review()
    const pending = pendingProduct()
    get.mockReturnValueOnce(pending.promise)
    click('Confirm order')
    await act(async () => {
      dispatch({ type: 'adjust', productId: 3, delta: 1 })
      pending.resolve({ data: product })
    })
    expect(location.pathname).toBe('/checkout')
    expect(screen.getByRole('link', { name: 'Cart, 3 items' })).toBeVisible()
    expect(screen.getByRole('alert')).toHaveTextContent(/cart changed/)
  })

  it.each([
    [
      '404',
      () => Promise.reject(new ApiError('missing', { kind: 'http', status: 404 })),
      /no longer available/,
    ],
    ['offline', () => Promise.reject(Error('offline')), /Could not verify/],
    ['malformed', () => Promise.resolve({ data: { ...product, price: -1 } }), /Could not verify/],
    ['mismatched ID', () => Promise.resolve({ data: other }), /Could not verify/],
  ] as const)(
    'blocks %s, preserves the cart and values and releases the lock for retry',
    async (_, response, message) => {
      mount()
      await review()
      get.mockImplementationOnce(response)
      click('Confirm order')
      expect(await screen.findByRole('alert')).toHaveTextContent(message)
      expect(field('Email')).toHaveValue('shopper@example.org')
      expect(button('Review order')).toBeDisabled()
      expect(storage.setItem).not.toHaveBeenCalled()
      click('Retry product check')
      await ready()
      click('Review order')
      await heading('Review your order')
      click('Confirm order')
      expect(await heading('Order confirmed')).toBeVisible()
      expect(get).toHaveBeenCalledTimes(4)
    },
  )

  it.each([
    [{ price: 4 }, /price of Notebook changed/, '$8.00', '$13.00'],
    [{ stock: 1 }, /quantity reduced to 1/, '$2.35', '$7.35'],
    [{ title: 'New title' }, /details changed/, '$4.70', '$9.70'],
  ] as const)('requires another review after %o', async (update, message, subtotal, total) => {
    mount()
    await review()
    get.mockResolvedValue({ data: { ...product, ...update } })
    click('Confirm order')
    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(field('Full name')).toHaveValue('Ánh')
    expectPrices(subtotal, total)
    expect(screen.queryByRole('button', { name: 'Confirm order' })).toBeNull()
    click('Review order')
    await heading('Review your order')
    click('Confirm order')
    expect(await heading('Order confirmed')).toBeVisible()
    expectPrices(subtotal, total)
    expect(get).toHaveBeenCalledTimes(3)
  })

  it('blocks a stockout, keeps the quantity, and restores entered values on restock', async () => {
    mount()
    await review()
    get.mockResolvedValueOnce({ data: { ...product, stock: 0 } })
    click('Confirm order')
    expect(await screen.findByRole('alert')).toHaveTextContent(/Out of stock: Notebook/)
    expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toBeVisible()
    expect(button('Review order')).toBeDisabled()
    click('Retry product check')
    await ready()
    expect(field('Shipping address')).toHaveValue('北区 12')
  })

  it.each([2, 10])('accepts a stock-only change to %i when sufficient', async (stock) => {
    mount()
    await review()
    get.mockResolvedValueOnce({ data: { ...product, stock } })
    click('Confirm order')
    expect(await heading('Order confirmed')).toBeVisible()
    expect(get).toHaveBeenCalledTimes(2)
  })

  it.each(['entry', 'confirmation'])(
    'discards a delayed %s response after a quantity adjustment',
    async (step) => {
      const pending = pendingProduct()
      if (step === 'entry') get.mockReturnValueOnce(pending.promise)
      mount()
      if (step === 'confirmation') {
        await review()
        get.mockReturnValueOnce(pending.promise)
        click('Confirm order')
      }
      await waitFor(() => expect(get).toHaveBeenCalledTimes(step === 'entry' ? 1 : 2))
      act(() => dispatch({ type: 'adjust', productId: 3, delta: 1 }))
      await act(async () => pending.resolve({ data: { ...product, price: 9, stock: 1 } }))
      expect(await screen.findByRole('alert')).toHaveTextContent(/cart changed/)
      expect(screen.getByRole('link', { name: 'Cart, 3 items' })).toBeVisible()
      expectPrices('$7.05', '$12.05')
      expect(location.pathname).toBe('/checkout')
      expect(storage.setItem).toHaveBeenCalledTimes(1)
    },
  )

  it('cancels pending confirmation when the shopper navigates away', async () => {
    mount()
    await review()
    const pending = pendingProduct()
    get.mockReturnValueOnce(pending.promise)
    click('Confirm order')
    fireEvent.click(screen.getByRole('link', { name: 'Back to cart' }))
    await heading('Shopping Cart')
    await act(async () => pending.resolve({ data: product }))
    expect(get.mock.calls[1]![1].signal.aborted).toBe(true)
    expect(storage.setItem).not.toHaveBeenCalled()
    expect(location.pathname).toBe('/cart')
  })

  it('preserves the cart and form if order creation fails', async () => {
    mount()
    await review()
    vi.spyOn(crypto, 'randomUUID').mockImplementationOnce(() => {
      throw Error('unavailable')
    })
    click('Confirm order')
    expect(await screen.findByRole('alert')).toHaveTextContent(/Unable to confirm/)
    expect(storage.setItem).not.toHaveBeenCalled()
    expect(field('Full name')).toHaveValue('Ánh')
  })
})

describe('receipt and persistence', () => {
  it('locks simultaneous confirmation, clears once, transfers only the receipt and replaces checkout', async () => {
    storage.getItem.mockReturnValue(saved([item, { ...other, productId: 8, quantity: 3 }]))
    mount('/cart')
    click('Checkout')
    await review()
    const pending = pendingProduct()
    get.mockReturnValueOnce(pending.promise)
    const confirm = button('Confirm order')
    const createId = vi.spyOn(crypto, 'randomUUID')
    act(() => {
      confirm.click()
      confirm.click()
    })
    expect(button('Verifying order…')).toBeDisabled()
    expect(get.mock.calls.map(([path]) => path)).toEqual([
      '/products/3',
      '/products/8',
      '/products/3',
      '/products/8',
    ])
    expect(storage.setItem).not.toHaveBeenCalled()
    await act(async () => pending.resolve({ data: product }))
    expect(await heading('Order confirmed')).toHaveFocus()
    expect(createId).toHaveBeenCalledTimes(1)
    const order = orderSchema.parse(location.state)
    expect(location.pathname).toBe('/order-confirmation/' + order.id)
    expect(order).toMatchObject({ subtotalCents: 773, totalQuantity: 5 })
    expect(JSON.stringify([location, storage.setItem.mock.calls, get.mock.calls])).not.toMatch(
      /shopper|Ánh|北区|456-789/,
    )
    expect(screen.getByText(/No payment has been processed/)).toBeVisible()
    expect(screen.getByText('3 × $1.01')).toBeVisible()
    expectPrices('$7.73', '$12.73')
    expect(
      within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', {
        name: 'Cart',
      }),
    ).toBeVisible()
    expect(storage.setItem).toHaveBeenCalledExactlyOnceWith(cartKey, saved([]))
    act(() => void navigate(-1))
    expect(await screen.findByText('Your cart is empty')).toBeVisible()
    act(() => dispatch({ type: 'add', product, quantity: 1 }))
    act(() => void navigate(1))
    expect(await heading('Order confirmed')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Cart, 1 item' })).toBeVisible()
    expect(get).toHaveBeenCalledTimes(4)
    expect(createId).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('link', { name: 'Continue Shopping' }))
    expect(await heading('Listing')).toBeVisible()
  })

  it.each(['read', 'write'])(
    'warns and clears in memory when storage fails on %s',
    async (mode) => {
      const fail = () => {
        throw new Error('blocked')
      }
      if (mode === 'read') storage.getItem.mockImplementation(fail)
      else storage.setItem.mockImplementation(fail)
      mount('/cart')
      if (mode === 'read') act(() => dispatch({ type: 'add', product, quantity: 2 }))
      click('Checkout')
      await review()
      click('Confirm order')
      await heading('Order confirmed')
      expect(await screen.findByRole('alert')).toHaveTextContent(/storage is unavailable/)
      expect(storage.setItem).toHaveBeenCalledTimes(mode === 'read' ? 0 : 1)
      expect(screen.queryByRole('link', { name: 'Cart, 2 items' })).toBeNull()
    },
  )

  it('renders the snapshot date, currency and a thumbnail fallback without shipping data', async () => {
    const order = createOrder([item])
    mount('/order-confirmation/' + order.id, order)
    await heading('Order confirmed')
    expect(document.querySelector('time')).toHaveAttribute('datetime', order.createdAt)
    expect(screen.getByText('USD')).toBeVisible()
    fireEvent.error(screen.getByRole('img', { name: item.title }))
    expect(screen.getByRole('img', { name: 'Image unavailable for ' + item.title })).toBeVisible()
    expect(screen.queryByText('Shipping address')).toBeNull()
    expectPrices('$4.70', '$9.70')
  })

  it('reads retained state on remount without touching a newer cart', async () => {
    const order = createOrder([{ ...item, quantity: 1 }])
    const path = '/order-confirmation/' + order.id
    mount(path, order).unmount()
    mount(path, order)
    expect(await heading('Order confirmed')).toBeVisible()
    expect(screen.getByText('Order ID: ' + order.id)).toBeVisible()
    expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toBeVisible()
    expect(storage.setItem).not.toHaveBeenCalled()
    expect(get).not.toHaveBeenCalled()
  })

  it.each(['missing', 'invalid', 'mismatch'])('recovers safely from %s state', async (reason) => {
    const order = createOrder([item])
    mount(
      '/order-confirmation/' + (reason === 'mismatch' ? 'wrong' : order.id),
      reason === 'missing' ? null : reason === 'invalid' ? { ...order, subtotalCents: 0 } : order,
    )
    expect(await heading('Order details unavailable')).toHaveFocus()
    expect(screen.queryByText('Order confirmed')).toBeNull()
    expect(screen.getByRole('link', { name: 'Continue Shopping' })).toHaveAttribute(
      'href',
      '/products',
    )
    expect(storage.setItem).not.toHaveBeenCalled()
    expect(get).not.toHaveBeenCalled()
  })
})
