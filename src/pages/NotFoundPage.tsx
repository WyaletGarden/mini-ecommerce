import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-xl py-12 text-center" aria-labelledby="not-found-title">
      <p className="text-sm font-bold uppercase tracking-widest text-teal-800">Page not found</p>
      <h1 id="not-found-title" className="mt-3 text-5xl font-bold tracking-tight text-stone-950">
        404
      </h1>
      <p className="mt-4 text-stone-600">We couldn’t find the page you were looking for.</p>
      <Link
        className="mt-7 inline-flex min-h-11 items-center rounded-lg bg-teal-700 px-5 font-semibold text-white hover:bg-teal-800"
        to="/products"
      >
        Back to products
      </Link>
    </section>
  )
}
