import { Navigate, Route, Routes } from 'react-router-dom'

import MainLayout from '@/layouts/MainLayout'

import ProductListPage from '@/pages/ProductListPage'
import ProductDetailPage from '@/pages/ProductDetailPage'
import CartPage from '@/pages/CartPage'
import CheckoutPage from '@/pages/CheckoutPage'
import OrderConfirmationPage from '@/pages/OrderConfirmationPage'
import NotFoundPage from '@/pages/NotFoundPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Navigate to="/products" replace />} />

        <Route path="products" element={<ProductListPage />} />

        <Route path="products/:id" element={<ProductDetailPage />} />

        <Route path="cart" element={<CartPage />} />

        <Route path="checkout" element={<CheckoutPage />} />

        <Route path="order-confirmation/:orderId" element={<OrderConfirmationPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
