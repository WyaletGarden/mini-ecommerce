import { useParams } from 'react-router-dom'

export default function OrderConfirmationPage() {
  const { orderId } = useParams()

  return (
    <section>
      <h1 className="text-3xl font-bold text-stone-950">Order confirmation</h1>
      <p className="mt-3 rounded-xl border border-dashed border-stone-300 bg-white p-6 text-stone-600">
        No order has been created. Confirmation behavior will be implemented with order creation in
        a later phase. <span>Order ID: {orderId}</span>
      </p>
    </section>
  )
}
