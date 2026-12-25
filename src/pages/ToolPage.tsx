import { lazy, Suspense } from 'react'
import { useParams } from 'react-router-dom'
import { getToolById } from '@/registry/tool-registry'

const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

function ToolSkeleton() {
  return (
    <div className="animate-pulse pb-20 md:pb-0">
      {/* Header band skeleton */}
      <div className="border-b bg-muted/30">
        <div className="mx-auto max-w-5xl px-6 py-5 space-y-4">
          <div className="flex gap-1.5 items-center">
            <div className="h-3 w-10 bg-muted rounded" />
            <div className="h-3 w-3 bg-muted rounded" />
            <div className="h-3 w-16 bg-muted rounded" />
            <div className="h-3 w-3 bg-muted rounded" />
            <div className="h-3 w-24 bg-muted rounded" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-muted shrink-0" />
            <div className="space-y-2">
              <div className="h-5 w-48 bg-muted rounded" />
              <div className="h-3.5 w-72 bg-muted rounded" />
            </div>
          </div>
        </div>
      </div>
      {/* Content skeleton */}
      <div className="mx-auto max-w-5xl px-6 py-6 space-y-4">
        <div className="h-12 bg-muted rounded-lg" />
        <div className="h-40 bg-muted rounded-xl" />
        <div className="h-10 w-32 bg-muted rounded-lg" />
      </div>
    </div>
  )
}

export default function ToolPage() {
  const { toolId } = useParams<{ toolId: string }>()
  const tool = getToolById(toolId ?? '')

  if (!tool) {
    return (
      <Suspense fallback={<ToolSkeleton />}>
        <NotFoundPage />
      </Suspense>
    )
  }

  const ToolComponent = tool.component

  return (
    <Suspense fallback={<ToolSkeleton />}>
      <ToolComponent />
    </Suspense>
  )
}
