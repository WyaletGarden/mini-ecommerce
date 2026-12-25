import Button from '@/components/ui/Button'

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  isRetrying?: boolean
  className?: string
}

export default function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  isRetrying = false,
  className = '',
}: ErrorStateProps) {
  return (
    <section
      role="alert"
      className={`rounded-xl border border-red-200 bg-red-50 p-6 text-center ${className}`}
    >
      <h2 className="text-lg font-semibold text-red-900">{title}</h2>
      <p className="mt-2 text-red-800">{message}</p>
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
