export default function ProductListPage() {
  return (
    <section aria-labelledby="products-heading">
      <div className="mb-8 max-w-2xl">
        <p className="mb-2 text-sm font-semibold tracking-wide text-blue-800">NovaStore</p>
        <h1
          id="products-heading"
          className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
        >
          Products
        </h1>
        <p className="mt-3 text-slate-600">Product browsing is not connected yet.</p>
      </div>
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Product browsing is coming soon</h2>
        <p className="mx-auto mt-2 max-w-lg text-slate-600">
          The product data service is ready. Listing, search, filtering, and sorting will be
          connected in a later phase.
        </p>
      </div>
    </section>
  )
}
