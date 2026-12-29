import type { ReactNode } from 'react'
import { BrowserRouter } from 'react-router-dom'
import QueryProvider from './QueryProvider'
import CartProvider from './CartProvider'

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <BrowserRouter>
      <QueryProvider>
        <CartProvider>{children}</CartProvider>
      </QueryProvider>
    </BrowserRouter>
  )
}
