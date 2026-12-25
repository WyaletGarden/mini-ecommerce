interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
  decorative?: boolean
  className?: string
}

const sizes = { sm: 'size-4 border-2', md: 'size-6 border-[3px]', lg: 'size-9 border-4' }

export default function Spinner({
  size = 'md',
  label = 'Loading',
  decorative = false,
  className = '',
}: SpinnerProps) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-blue-700 border-r-transparent ${sizes[size]} ${className}`}
      role={decorative ? undefined : 'status'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
    />
  )
}
