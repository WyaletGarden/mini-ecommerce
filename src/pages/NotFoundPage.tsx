import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section
      className="panel mx-auto mt-10 max-w-xl px-4 py-12 text-center"
      aria-labelledby="not-found-title"
    >
      <p className="text-sm font-bold uppercase tracking-widest text-primary">Page not found</p>
      <h1
        id="not-found-title"
        className="mt-3 font-display text-5xl font-bold tracking-tight text-ink"
      >
        404
      </h1>
      <p className="mt-4 text-muted">We couldn’t find the page you were looking for.</p>
      <Link className="primary-link mt-7" to="/products">
        Back to products
      </Link>
    </section>
  )
}
