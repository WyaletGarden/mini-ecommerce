import { useCart } from '@/hooks/useCart'
import Button from '@/components/ui/Button'
import { useLayoutEffect, useRef } from 'react'
import { Outlet, matchPath, useLocation } from 'react-router-dom'

import Header from '@/components/common/Header'
import Footer from '@/components/common/Footer'
import Container from '@/components/common/Container'

const titles = {
  '/products': 'Products',
  '/products/:id': 'Product details',
  '/cart': 'Shopping Cart',
  '/checkout': 'Checkout',
  '/order-confirmation/:orderId': 'Order confirmation',
}

export default function MainLayout() {
  const { totalQuantity, message, persistence, saveRecoveredCart } = useCart()
  const { pathname, hash, key } = useLocation()
  const previousPath = useRef(pathname)
  useLayoutEffect(() => {
    if (hash === '#catalog') {
      const catalog = document.getElementById('catalog')
      catalog?.focus({ preventScroll: true })
      catalog?.scrollIntoView?.()
    } else if (previousPath.current !== pathname && !hash) {
      document.documentElement.scrollTop = 0
    }
    previousPath.current = pathname
  }, [pathname, hash, key])
  useLayoutEffect(() => {
    const route = Object.entries(titles).find(([pattern]) => matchPath(pattern, pathname))
    document.title = (route?.[1] ?? 'Page not found') + ' · NovaStore'
  }, [pathname])
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-50 rounded bg-white px-4 py-2 text-primary focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header cartCount={totalQuantity} message={message} />
      <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 pb-10">
        <Container>
          {persistence !== 'ready' && (
            <div
              role="alert"
              className="my-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
            >
              {persistence === 'recovered' ? (
                <>
                  Some saved cart data could not be restored. Changes stay in this tab until you
                  replace the saved cart.
                  <Button
                    className="mt-2 block"
                    size="sm"
                    variant="outline"
                    onClick={saveRecoveredCart}
                  >
                    Replace saved cart with current cart
                  </Button>
                </>
              ) : (
                'Cart storage is unavailable. Changes will be lost on reload.'
              )}
            </div>
          )}
          <Outlet />
        </Container>
      </main>

      <Footer />
    </div>
  )
}
