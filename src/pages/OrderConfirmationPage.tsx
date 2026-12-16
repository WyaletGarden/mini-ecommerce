import { useParams } from 'react-router-dom'

export default function OrderConfirmationPage() {
  const { orderId } = useParams()

  return (
    <section>
      <h1 className="text-2xl font-bold">Order Confirmation</h1>
      <p>Order ID: {orderId}</p>
    </section>
  )
}
