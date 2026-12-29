import { Link } from 'react-router-dom'
import Container from '@/components/common/Container'

export default function Footer() {
  return (
    <footer className="border-t border-line bg-tint">
      <Container className="flex flex-col items-center justify-between gap-3 py-6 text-sm text-muted sm:flex-row">
        <p>
          © {new Date().getFullYear()}{' '}
          <strong className="font-display text-primary">NovaStore</strong> · Educational demo
        </p>
        <nav aria-label="Footer navigation" className="flex gap-5">
          <Link className="font-semibold hover:text-primary hover:underline" to="/products">
            Products
          </Link>
          <Link className="font-semibold hover:text-primary hover:underline" to="/cart">
            Cart
          </Link>
        </nav>
      </Container>
    </footer>
  )
}
