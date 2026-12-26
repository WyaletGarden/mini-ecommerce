import { useQueryClient } from '@tanstack/react-query'
import AppProviders from '@/providers/AppProviders'
import { productKeys } from '@/constants/query-keys'
import { StrictMode } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, afterEach } from 'vitest'
import CartProvider from '@/providers/CartProvider'
import { useCart } from '@/hooks/useCart'
import App from '@/App'

const product = {
  id: 3,
  title: 'Notebook',
  description: 'Paper notebook',
  thumbnail: 'https://example.org/notebook',
  stock: 3,
  price: 2.35,
  images: [],
  rating: 4,
  category: 'paper',
}
vi.mock('@/hooks/useProduct', () => ({ useProduct: () => ({ data: product }) }))
vi.mock('@/pages/ProductListPage', () => ({ default: () => <h1>Listing</h1> }))

function mount(path = '/products/3') {
  return render(
    <StrictMode>
      <MemoryRouter initialEntries={[path]}>
        <CartProvider>
          <App />
        </CartProvider>
      </MemoryRouter>
    </StrictMode>,
  )
}
function storage(raw: string | null = null) {
  const mock = {
    getItem: vi.fn(() => raw),
    setItem: vi.fn((_key: string, value: string) => {
      raw = value
    }),
  }
  vi.stubGlobal('localStorage', mock)
  return mock
}
afterEach(() => vi.unstubAllGlobals())
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
describe('shared cart', () => {
  it('merges, limits remaining quantity, restores the badge and removes the last line', () => {
    const saved = storage()
    const view = mount()
    expect(saved.setItem).not.toHaveBeenCalled()
    click('Increase quantity')
    click('Add to Cart')
    expect(screen.getByLabelText('Quantity')).toHaveTextContent('1')
    expect(screen.getByRole('button', { name: 'Increase quantity' })).toBeDisabled()
    click('Add to Cart')
    expect(screen.getByRole('button', { name: 'Add to Cart' })).toBeDisabled()
    fireEvent.click(screen.getByRole('link', { name: 'Cart, 3 items' }))
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    click('Decrease quantity for Notebook')
    expect(screen.getByText('$4.70', { selector: 'dd' })).toBeVisible()
    view.unmount()
    saved.setItem.mockClear()
    mount('/cart')
    expect(saved.setItem).not.toHaveBeenCalled()
    expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toBeVisible()
    click('Open navigation menu')
    expect(
      within(screen.getByRole('navigation', { name: 'Mobile navigation' })).getByRole('link', {
        name: 'Cart, 2 items',
      }),
    ).toBeVisible()
    click('Remove Notebook')
    expect(screen.getByText('Your cart is empty')).toBeVisible()
    fireEvent.click(screen.getByRole('link', { name: 'Continue Shopping' }))
    expect(screen.getByText('Listing')).toBeVisible()
  })
  it.each(['{', '{"version":9,"items":[]}'])(
    'only replaces protected data by explicit choice %s',
    (raw) => {
      const saved = storage(raw)
      mount()
      click('Add to Cart')
      expect(saved.setItem).not.toHaveBeenCalled()
      click('Replace saved cart with current cart')
      expect(saved.setItem).toHaveBeenCalledTimes(1)
      expect(screen.queryByRole('alert')).toBeNull()
    },
  )
  it.each(['getItem', 'setItem'] as const)(
    'keeps the cart in memory on %s failure',
    async (method) => {
      const saved = storage()
      saved[method].mockImplementation(() => {
        throw new Error('denied')
      })
      mount()
      click('Add to Cart')
      expect(await screen.findByRole('alert')).toHaveTextContent(/storage is unavailable/)
      click('Add to Cart')
      expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toBeVisible()
      expect(saved.setItem).toHaveBeenCalledTimes(method === 'getItem' ? 0 : 1)
    },
  )
  it('reconciles restored lines only on valid product query results', async () => {
    const saved = storage(
      JSON.stringify({ version: 1, items: [{ ...product, productId: 3, quantity: 3 }] }),
    )
    let client: ReturnType<typeof useQueryClient>
    function Probe() {
      client = useQueryClient()
      const { totalQuantity, subtotal } = useCart()
      return (
        <span>
          Quantity {totalQuantity} · {subtotal}
        </span>
      )
    }
    render(
      <AppProviders>
        <Probe />
      </AppProviders>,
    )
    act(() => {
      client.setQueryData(productKeys.detail(9), { ...product, stock: 0 })
      client.setQueryData(productKeys.detail(3), { ...product, stock: -1 })
    })
    expect(saved.setItem).not.toHaveBeenCalled()
    act(() => {
      client.setQueryData(productKeys.list(), {
        products: [{ ...product, stock: 2, price: 4 }],
        limit: 12,
        total: 1,
        skip: 0,
      })
    })
    expect(screen.getByText('Quantity 2 · 8')).toBeVisible()
    await act(async () => {
      await expect(
        client.fetchQuery({
          queryKey: productKeys.detail(3),
          queryFn: async () => {
            throw Error('offline')
          },
          retry: false,
          staleTime: 0,
        }),
      ).rejects.toThrow('offline')
    })
    expect(screen.getByText('Quantity 2 · 8')).toBeVisible()
    act(() => {
      client.setQueryData(productKeys.detail(3), { ...product, stock: 1, price: 5 })
    })
    expect(screen.getByText('Quantity 1 · 5')).toBeVisible()
    expect(saved.setItem).toHaveBeenCalledTimes(2)
  })
  it('applies queued changes in order, exposes rejection and keeps unavailable rows removable', () => {
    storage()
    let dispatch: ReturnType<typeof useCart>['dispatch']
    function Driver() {
      dispatch = useCart().dispatch
      return null
    }
    render(
      <MemoryRouter initialEntries={['/cart']}>
        <CartProvider>
          <Driver />
          <App />
        </CartProvider>
      </MemoryRouter>,
    )
    act(() => {
      dispatch({ type: 'add', product, quantity: 1 })
      dispatch({ type: 'adjust', productId: 3, delta: 1 })
      dispatch({ type: 'add', product, quantity: 2 })
    })
    expect(screen.getByText(/Not enough stock/)).toBeVisible()
    expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toBeVisible()
    act(() => dispatch({ type: 'reconcile', products: [{ ...product, stock: 1 }] }))
    expect(screen.getByRole('link', { name: 'Cart, 1 item' })).toBeVisible()
    act(() => dispatch({ type: 'reconcile', products: [{ ...product, stock: 0 }] }))
    expect(screen.getByText(/Totals include/)).toBeVisible()
    expect(screen.getByRole('button', { name: 'Increase quantity for Notebook' })).toBeDisabled()
    fireEvent.error(screen.getByRole('img', { name: 'Notebook' }))
    expect(screen.getByRole('img', { name: 'Image unavailable for Notebook' })).toBeVisible()
    click('Remove Notebook')
    expect(screen.getByText('Your cart is empty')).toBeVisible()
  })
})
