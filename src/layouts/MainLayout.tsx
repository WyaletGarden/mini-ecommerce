import { useCart } from '@/hooks/useCart'
import Button from '@/components/ui/Button'
import { Outlet } from 'react-router-dom'

import Header from '@/components/common/Header'
import Footer from '@/components/common/Footer'
import Container from '@/components/common/Container'

export default function MainLayout() {
  const { totalQuantity, message, persistence, saveRecoveredCart } = useCart()
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-50 rounded bg-white px-4 py-2 text-blue-800 focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header cartCount={totalQuantity} />
      <div
        role="status"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-4 bottom-6 z-50 mx-auto max-w-md"
      >
        {message && (
          <p className="rounded-xl bg-slate-950 p-4 text-center text-sm wrap-anywhere text-white shadow-lg">
            {message}
          </p>
        )}
      </div>

      <main id="main-content" tabIndex={-1} className="flex-1 py-8 sm:py-10">
        <Container>
          {persistence !== 'ready' && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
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
