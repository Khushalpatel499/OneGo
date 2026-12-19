import { useParams, Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ToolCard } from '@/components/common/ToolCard'
import { EmptyState } from '@/components/common/EmptyState'
import { getToolsByCategory } from '@/registry/tool-registry'
import { CATEGORIES } from '@/registry/tool-categories'
import { getIcon } from '@/lib/icons'
import { cn } from '@/lib/utils'
import { useHead } from '@/hooks/useHead'
import { useScrollReveal } from '@/hooks/useScrollReveal'

export default function CategoryPage() {
  const { category } = useParams<{ category: string }>()
  const cat = CATEGORIES.find(c => c.id === category)
  const tools = getToolsByCategory(category ?? '')
  const Icon = getIcon(cat?.icon ?? '')
  const gridRef = useScrollReveal<HTMLDivElement>()

  useHead({ title: cat?.label, description: cat?.description })

  if (!cat) {
    return (
      <div className="px-6 py-20 text-center">
        <p className="text-lg font-medium">Category not found.</p>
        <Link to="/" className="text-primary hover:underline text-sm mt-2 inline-block">Go home</Link>
      </div>
    )
  }

  const bandGradients: Record<string, string> = {
    images:    'from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30',
    pdf:       'from-red-50 to-rose-50 dark:from-red-950/30 dark:to-rose-950/30',
    developer: 'from-blue-50 to-sky-50 dark:from-blue-950/30 dark:to-sky-950/30',
    data:      'from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30',
    files:     'from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30',
    text:      'from-pink-50 to-fuchsia-50 dark:from-pink-950/30 dark:to-fuchsia-950/30',
  }
  const gradient = bandGradients[cat.id] ?? 'from-primary/5 to-primary/10'

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className={cn('relative px-6 pt-8 pb-7 border-b overflow-hidden bg-gradient-to-br', gradient)}>
        <div className="flex items-start justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/70 dark:bg-black/20 backdrop-blur-sm border border-white/60 dark:border-white/10 p-3.5 shrink-0 shadow-sm animate-pop-in">
              <Icon className={cn('h-7 w-7', cat.color)} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="inline-flex items-center rounded-full bg-white/70 dark:bg-black/20 border border-black/10 dark:border-white/10 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-muted-foreground">{tools.length} tools</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none">{cat.label}</h1>
              <p className="text-muted-foreground mt-2 text-[14px] max-w-lg leading-relaxed">{cat.description}</p>
            </div>
          </div>
          <Link
            to="/tools"
            className="hidden sm:flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors shrink-0 mt-1"
          >
            All tools <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Grid */}
      <div className="px-6 py-6">
        {tools.length === 0 ? (
          <EmptyState title="No tools yet" description="Tools for this category are coming soon." />
        ) : (
          <div ref={gridRef} className="stagger-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {tools.map(tool => <ToolCard key={tool.id} tool={tool} />)}
          </div>
        )}
      </div>
    </div>
  )
}
