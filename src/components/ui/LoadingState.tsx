import Spinner from '@/components/ui/Spinner'

interface LoadingStateProps {
  message?: string
  className?: string
}

export default function LoadingState({ message = 'Loading…', className = '' }: LoadingStateProps) {
  return (
    <div
      role="status"
      className={`panel flex min-h-40 flex-col items-center justify-center gap-3 text-muted ${className}`}
    >
      <Spinner decorative />
      <span>{message}</span>
    </div>
  )
}
