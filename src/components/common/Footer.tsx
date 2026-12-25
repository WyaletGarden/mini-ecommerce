import { Link } from 'react-router-dom'
import Container from '@/components/common/Container'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <Container className="flex flex-col items-center justify-between gap-3 py-6 text-sm text-slate-600 sm:flex-row">
        <p>© {new Date().getFullYear()} NovaStore · Mini E-Commerce educational demo</p>
        <nav aria-label="Footer navigation" className="flex gap-5">
          <Link className="hover:text-blue-800" to="/products">
            Products
          </Link>
          <Link className="hover:text-blue-800" to="/cart">
            Cart
          </Link>
        </nav>
      </Container>
    </footer>
  )
}
