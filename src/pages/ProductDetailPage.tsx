import { useParams } from 'react-router-dom'

export default function ProductDetailPage() {
  const { id } = useParams()

  return (
    <section>
      <h1 className="text-2xl font-bold">Product Detail</h1>
      <p>Product ID: {id}</p>
    </section>
  )
}
