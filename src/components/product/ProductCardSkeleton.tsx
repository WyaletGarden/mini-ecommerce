import Skeleton from '@/components/ui/Skeleton'
export default function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="panel grid gap-3 p-3">
      <Skeleton className="aspect-square rounded-xl" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-5 w-4/5" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="mt-4 h-5 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-9" />
    </div>
  )
}
