import { useParams } from 'react-router-dom'

export default function OrderConfirmationPage() {
  const { orderId } = useParams()

  return (
    <section>
      <h1 className="font-display text-3xl font-bold text-slate-950">Order confirmation</h1>
      <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-slate-600">
        No order has been created. Confirmation behavior will be implemented with order creation in
        a later phase. <span>Order ID: {orderId}</span>
      </p>
    </section>
  )
}
