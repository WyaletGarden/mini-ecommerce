import { CircleAlert } from 'lucide-react'
import Button from '@/components/ui/Button'

interface ErrorStateProps {
  heading?: 'h1' | 'h2'
  title?: string
  message: string
  onRetry?: () => void
  isRetrying?: boolean
  className?: string
}

export default function ErrorState({
  heading: Heading = 'h2',
  title = 'Something went wrong',
  message,
  onRetry,
  isRetrying = false,
  className = '',
}: ErrorStateProps) {
  return (
    <section role="alert" className={`panel p-6 text-center ${className}`}>
      <CircleAlert
        className="mx-auto mb-4 size-14 rounded-full bg-red-50 p-3 text-danger"
        aria-hidden="true"
      />
      <Heading className="panel-title">{title}</Heading>
      <p className="mt-2 text-danger">{message}</p>
      {onRetry && (
        <Button
          className="mt-4"
          variant="outline"
          onClick={onRetry}
          isLoading={isRetrying}
          loadingText="Retrying…"
        >
          Try again
        </Button>
      )}
    </section>
  )
}
