import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import App from '@/App'

function renderAtRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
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
  })
})
