import { useParams } from 'react-router-dom'

export default function ProductDetailPage() {
  const { id } = useParams()

  return (
    <section aria-labelledby="product-detail-heading">
      <h1 id="product-detail-heading" className="font-display text-3xl font-bold text-slate-950">
        Product detail
      </h1>
      <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-6 sm:p-10">
        <p className="text-sm font-medium text-blue-800">Product ID: {id}</p>
        <p className="mt-3 text-slate-600">Product details will be connected in a later phase.</p>
      </div>
    </section>
  )
}
