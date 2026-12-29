import { PackageOpen } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export default function EmptyState({
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <section className={`panel px-6 py-12 text-center ${className}`}>
      <PackageOpen
        className="mx-auto mb-4 size-14 rounded-full bg-tint p-3 text-primary"
        aria-hidden="true"
      />
      <h2 className="panel-title">{title}</h2>
      {description && <p className="mx-auto mt-2 max-w-md text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </section>
  )
}
