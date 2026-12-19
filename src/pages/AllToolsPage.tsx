import { useState, useMemo } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { Input } from '@/components/ui/input'
import { ToolCard } from '@/components/common/ToolCard'
import { EmptyState } from '@/components/common/EmptyState'
import { useSearch } from '@/hooks/useSearch'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { getAllTools } from '@/registry/tool-registry'
import { CATEGORIES } from '@/registry/tool-categories'
import { isToolNew } from '@/lib/utils'

type SortKey = 'default' | 'az' | 'za' | 'new'

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'az', label: 'A → Z' },
  { value: 'za', label: 'Z → A' },
  { value: 'new', label: 'New first' },
]

export default function AllToolsPage() {
  const [searchParams] = useSearchParams()
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [sort, setSort] = useState<SortKey>(() => {
    const s = searchParams.get('sort')
    return (s === 'az' || s === 'za' || s === 'new') ? s : 'default'
  })

  function handleCategoryChange(cat: string) {
    setActiveCategory(cat)
    setSort('default')
    setQuery('')
  }
  const { query, setQuery, results, hasQuery } = useSearch()
  const gridRef = useScrollReveal<HTMLDivElement>()

  const allTools = getAllTools()

  const displayed = useMemo(() => {
    let list = hasQuery
      ? results
      : activeCategory === 'all'
      ? allTools
      : allTools.filter(t => t.category === activeCategory)

    if (sort === 'az') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === 'za') list = [...list].sort((a, b) => b.name.localeCompare(a.name))
    else if (sort === 'new') list = [...list].sort((a, b) => (isToolNew(b) ? 1 : 0) - (isToolNew(a) ? 1 : 0))

    return list
  }, [hasQuery, results, activeCategory, allTools, sort])

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="relative px-6 pt-8 pb-7 border-b overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-violet-50/30 dark:from-blue-950/20 dark:via-transparent dark:to-violet-950/20 pointer-events-none" />
        <div className="relative">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none">All Tools</h1>
          <p className="text-muted-foreground mt-2 text-[14px]">
            <span className="font-semibold text-foreground">{allTools.length}</span> tools — all running locally in your browser.
          </p>
        </div>
      </div>

      <div className="px-6 py-6">

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search tools…" className="pl-9" value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0" />
          <select
            value={sort}
            onChange={e => setSort(e.target.value as SortKey)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => handleCategoryChange('all')}
          className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${activeCategory === 'all' ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}
        >
          All <span className="ml-1 opacity-60 text-xs">{allTools.length}</span>
        </button>
        {CATEGORIES.map(cat => {
          const count = allTools.filter(t => t.category === cat.id).length
          return (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${activeCategory === cat.id ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}
            >
              {cat.label} <span className="ml-1 opacity-60 text-xs">{count}</span>
            </button>
          )
        })}
      </div>

      {displayed.length === 0 ? (
        <EmptyState
          title="No tools found"
          description={`No results for "${query}". Try a different search term.`}
        />
      ) : (
        <>
          {(hasQuery || activeCategory !== 'all') && (
            <p className="text-sm text-muted-foreground mb-4">
              Showing {displayed.length} of {allTools.length} tools
            </p>
          )}
          <div ref={gridRef} className="stagger-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayed.map(tool => <ToolCard key={tool.id} tool={tool} />)}
          </div>
        </>
      )}
      </div>
    </div>
  )
}
