import { Check } from 'lucide-react'
const stages = ['Cart', 'Checkout', 'Confirmation']
export default function PurchaseProgress({ stage }: { stage: 'cart' | 'checkout' }) {
  const current = stage === 'cart' ? 0 : 1
  return (
    <div
      role="group"
      aria-label="Order progress"
      className="mb-6 flex items-center justify-center rounded-2xl bg-tint px-2 py-4 shadow-card sm:mb-8 sm:p-6"
    >
      {stages.map((label, index) => {
        const active = index === current
        const complete = index < current
        return (
          <div
            key={label}
            className={`flex min-w-0 items-center ${index ? 'before:-translate-y-2.5 sm:before:translate-y-0 sm:before:mx-5 before:mx-1 before:h-1 before:w-6 before:rounded-full sm:before:w-10 md:before:w-16 lg:before:w-28' : ''} ${index <= current ? 'before:bg-primary' : 'before:bg-line'}`}
          >
            <div
              aria-current={active ? 'step' : undefined}
              className={`flex flex-col items-center gap-2 sm:flex-row sm:gap-3 ${active ? 'text-primary' : complete ? 'text-success' : 'text-muted'}`}
            >
              <span
                className={`grid size-8 place-items-center rounded-full font-display text-sm font-bold sm:size-10 ${active ? 'bg-primary text-white ring-4 ring-line' : complete ? 'bg-success text-white' : 'bg-line'}`}
              >
                {complete ? <Check size={18} aria-label="Complete" /> : index + 1}
              </span>
              <span className="font-display text-[11px] font-bold min-[23rem]:text-xs sm:text-base">
                <span className="hidden text-[11px] uppercase sm:block">Step {index + 1}</span>
                {label}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
