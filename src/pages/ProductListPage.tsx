export default function ProductListPage() {
  return (
    <section aria-labelledby="products-heading">
      <div className="mb-8 max-w-2xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-teal-800">
          Thoughtful finds
        </p>
        <h1
          id="products-heading"
          className="text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl"
        >
          Products
        </h1>
        <p className="mt-3 text-stone-600">Browse our collection of everyday essentials.</p>
      </div>
      <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
        <h2 className="text-lg font-semibold text-stone-900">Product browsing is coming soon</h2>
        <p className="mx-auto mt-2 max-w-lg text-stone-600">
          The product data service is ready. Listing, search, filtering, and sorting will be
          connected in a later phase.
        </p>
      </div>
    </section>
  )
}
