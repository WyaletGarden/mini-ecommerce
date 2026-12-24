import { Outlet } from 'react-router-dom'

import Header from '@/components/common/Header'
import Footer from '@/components/common/Footer'
import Container from '@/components/common/Container'

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-50 rounded bg-white px-4 py-2 text-teal-800 focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />

      <main id="main-content" tabIndex={-1} className="flex-1 py-8 sm:py-10">
        <Container>
          <Outlet />
        </Container>
      </main>

      <Footer />
    </div>
  )
}
