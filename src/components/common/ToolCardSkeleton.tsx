import { cn } from '@/lib/utils'

interface ToolCardSkeletonProps {
  compact?: boolean
  count?: number
  className?: string
}

function SingleSkeleton({ compact }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="rounded-xl border bg-card p-3 card-shadow space-y-2">
        <div className="flex items-center gap-2">
          <div className="skeleton h-8 w-8 rounded-lg shrink-0" />
          <div className="skeleton h-3.5 w-24 rounded" />
        </div>
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-3/4 rounded" />
      </div>
    )
  }
  return (
    <div className="rounded-xl border bg-card overflow-hidden card-shadow">
      <div className="skeleton h-[110px] w-full rounded-none" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-4 w-32 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-4/5 rounded" />
      </div>
    </div>
  )
}

export function ToolCardSkeleton({ compact, count = 1, className }: ToolCardSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={cn(className)}>
          <SingleSkeleton compact={compact} />
        </div>
      ))}
    </>
  )
}
