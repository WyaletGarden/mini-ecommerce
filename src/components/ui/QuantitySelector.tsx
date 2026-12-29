import { Minus, Plus } from 'lucide-react'

interface QuantityProps {
  quantity: number
  maximum: number
  productName?: string
  onAdjust: (delta: 1 | -1) => void
}

export default function QuantitySelector({
  quantity,
  maximum,
  productName,
  onAdjust,
}: QuantityProps) {
  const suffix = productName ? ' for ' + productName : ''
  const control = `grid shrink-0 place-items-center rounded-lg text-muted transition hover:bg-line enabled:active:scale-95 disabled:opacity-40 ${productName ? 'size-10' : 'size-12'}`
  return (
    <div className="inline-flex max-w-full items-center rounded-xl bg-control">
      <button
        type="button"
        className={control}
        aria-label={'Decrease quantity' + suffix}
        disabled={!maximum || quantity <= 1}
        onClick={() => onAdjust(-1)}
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <output
        id={productName ? undefined : 'product-quantity'}
        aria-label={'Quantity' + suffix}
        aria-live="polite"
        className="min-w-8 text-center text-sm font-semibold tabular-nums"
      >
        {quantity}
      </output>
      <button
        type="button"
        className={control}
        aria-label={'Increase quantity' + suffix}
        disabled={quantity >= maximum}
        onClick={() => onAdjust(1)}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
