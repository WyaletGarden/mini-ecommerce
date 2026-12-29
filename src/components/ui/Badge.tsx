import type { HTMLAttributes, ReactNode } from 'react'

type BadgeVariant = 'neutral' | 'success' | 'warning' | 'error' | 'info'
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  children: ReactNode
}

const styles: Record<BadgeVariant, string> = {
  neutral: 'bg-tint text-muted',
  success: 'bg-mint text-emerald-950',
  warning: 'bg-amber-50 text-amber-800',
  error: 'bg-red-50 text-red-800',
  info: 'bg-line text-primary',
}

export default function Badge({
  variant = 'neutral',
  className = '',
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
