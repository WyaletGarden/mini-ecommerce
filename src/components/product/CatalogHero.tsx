import { ArrowDown, TicketPercent, Truck, Zap } from 'lucide-react'
import workspace from '@/assets/workspace.jpg'
import { DISCOUNT_CAP_CENTS, DISCOUNT_CODE, FREE_SHIPPING_CENTS } from '@/utils/pricing'
import { formatPrice } from '@/utils/format-price'

export default function CatalogHero() {
  const savings = `Save 10% up to ${formatPrice(DISCOUNT_CAP_CENTS / 100)}`
  return (
    <div className="hero grid items-center gap-8 rounded-2xl p-6 text-white shadow-md sm:p-8 md:grid-cols-[1fr_14rem] lg:grid-cols-[1fr_20rem] lg:p-12">
      <div className="space-y-4">
        <p className="flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold tracking-wider uppercase">
          <Zap size={16} aria-hidden="true" />
          NovaStore collection
        </p>
        <h1 className="max-w-[43rem] font-display text-[2rem] leading-tight font-bold tracking-tight text-balance lg:text-5xl lg:leading-[1.2]">
          Everyday essentials for work and home
        </h1>
        <p className="max-w-xl text-sm leading-relaxed sm:text-base">
          Shop laptops and accessories for your desk, furniture for your home and everyday favorites
          from across the store.
        </p>
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <a
            href="#catalog"
            className="action min-h-11 bg-white px-6 text-sm text-primary shadow-sm hover:bg-control"
          >
            Browse products <ArrowDown size={18} aria-hidden="true" />
          </a>
          <p className="flex items-center gap-2 text-xs font-medium">
            <TicketPercent size={20} aria-hidden="true" className="shrink-0 text-mint md:hidden" />
            <span className="md:hidden">
              {savings} with {DISCOUNT_CODE}
            </span>
            <Truck size={20} className="hidden text-mint md:block" aria-hidden="true" />
            <span className="hidden md:inline">
              Free shipping from {formatPrice(FREE_SHIPPING_CENTS / 100)}
            </span>
          </p>
        </div>
      </div>
      <div className="relative hidden aspect-square rounded-2xl bg-white/20 p-3 shadow-xl md:block">
        <img src={workspace} alt="" className="size-full rounded-xl object-cover" />
        <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-2 rounded-xl bg-canvas/95 p-3 text-ink shadow-sm">
          <div>
            <p className="text-xs text-muted">{savings}</p>
            <p className="mt-0.5 font-display text-base font-bold">Use {DISCOUNT_CODE}</p>
          </div>
          <TicketPercent aria-hidden="true" className="text-primary" />
        </div>
      </div>
    </div>
  )
}
