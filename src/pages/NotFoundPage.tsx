import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="py-20 text-center">
      <h1 className="text-5xl font-bold">404</h1>

      <p className="mt-4 text-gray-500">Page not found</p>

      <Link
        to="/products"
        className="mt-6 inline-block rounded-lg bg-gray-900 px-5 py-3 text-white"
      >
        Back to Products
      </Link>
    </section>
  )
}
