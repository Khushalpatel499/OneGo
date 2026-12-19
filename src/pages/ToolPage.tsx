import { lazy, Suspense } from 'react'
import { useParams } from 'react-router-dom'
import { getToolById } from '@/registry/tool-registry'

const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

function ToolSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-4 animate-pulse">
      <div className="h-4 w-48 bg-muted rounded" />
      <div className="h-8 w-64 bg-muted rounded" />
      <div className="h-4 w-96 bg-muted rounded" />
      <div className="h-48 bg-muted rounded-xl" />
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
