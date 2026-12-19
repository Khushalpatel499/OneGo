import { Link } from 'react-router-dom'
import { getRelatedTools } from '@/registry/tool-registry'
import { ToolCard } from '@/components/common/ToolCard'

export function RelatedTools({ toolId }: { toolId: string }) {
  const related = getRelatedTools(toolId)
  if (related.length === 0) return null

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Related Tools</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {related.map(tool => (
          <ToolCard key={tool.id} tool={tool} compact />
        ))}
      </div>
    </div>
  )
}
