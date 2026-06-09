import { cn } from '../../lib/utils'

export default function LoadingSkeleton({ className, count = 1 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={cn("animate-pulse bg-muted rounded-lg h-16", className)} />
      ))}
    </div>
  )
}
