export default function CheckoutPage() {
  return (
    <section aria-labelledby="checkout-heading">
      <h1 id="checkout-heading" className="text-3xl font-bold text-stone-950">
        Checkout
      </h1>
      <div className="mt-6 rounded-xl border border-dashed border-stone-300 bg-white p-8">
        <h2 className="font-semibold text-stone-900">Checkout is not available yet</h2>
        <p className="mt-2 text-stone-600">
          No order or payment will be submitted. Checkout behavior will be added in a later phase.
        </p>
      </div>
    </section>
  )
}
