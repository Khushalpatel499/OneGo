import { useState, useMemo } from 'react'
import { Search, SlidersHorizontal, ChevronDown, ChevronUp, LayoutGrid, List, ArrowRight, Zap } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Input } from '@/components/ui/input'
import { ToolCard } from '@/components/common/ToolCard'
import { EmptyState } from '@/components/common/EmptyState'
import { useSearch } from '@/hooks/useSearch'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { getAllTools, getToolsByCategory } from '@/registry/tool-registry'
import { CATEGORIES } from '@/registry/tool-categories'
import { getIcon } from '@/lib/icons'
import { isToolNew, cn } from '@/lib/utils'
import { getTotalUsage } from '@/hooks/useToolUsage'
import type { ToolMeta } from '@/types'

type SortKey = 'default' | 'az' | 'za' | 'new'

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'az', label: 'A → Z' },
  { value: 'za', label: 'Z → A' },
  { value: 'new', label: 'New first' },
]

const CAT_COLORS: Record<string, string> = {
  images: 'text-violet-600 dark:text-violet-400', pdf: 'text-red-600 dark:text-red-400',
  developer: 'text-blue-600 dark:text-blue-400', data: 'text-emerald-600 dark:text-emerald-400',
  files: 'text-orange-600 dark:text-orange-400', text: 'text-pink-600 dark:text-pink-400',
  math: 'text-cyan-600 dark:text-cyan-400', security: 'text-emerald-600 dark:text-emerald-400',
  network: 'text-sky-600 dark:text-sky-400',
  finance: 'text-yellow-600 dark:text-yellow-400',
}

const CAT_ICON_BG: Record<string, string> = {
  images: 'bg-violet-100 dark:bg-violet-900/30', pdf: 'bg-red-100 dark:bg-red-900/30',
  developer: 'bg-blue-100 dark:bg-blue-900/30', data: 'bg-emerald-100 dark:bg-emerald-900/30',
  files: 'bg-orange-100 dark:bg-orange-900/30', text: 'bg-pink-100 dark:bg-pink-900/30',
  math: 'bg-cyan-100 dark:bg-cyan-900/30', security: 'bg-emerald-100 dark:bg-emerald-900/30',
  network: 'bg-sky-100 dark:bg-sky-900/30',
  finance: 'bg-yellow-100 dark:bg-yellow-900/30',
}

export function ToolListRow({ tool }: { tool: ToolMeta }) {
  const Icon = getIcon(tool.icon)
  return (
    <Link
      to={tool.route}
      className="group flex items-center gap-3 rounded-lg border bg-card px-4 py-3 transition-all hover:border-primary/30 hover:bg-accent/30 active:scale-[0.99]"
    >
      <div className={cn('rounded-md p-1.5 shrink-0', CAT_ICON_BG[tool.category] ?? 'bg-muted')}>
        <Icon className={cn('h-4 w-4', CAT_COLORS[tool.category] ?? 'text-muted-foreground')} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold leading-tight">{tool.name}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{tool.description}</p>
      </div>
      <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 capitalize', CAT_ICON_BG[tool.category] ?? 'bg-muted', CAT_COLORS[tool.category] ?? 'text-muted-foreground')}>
        {tool.category}
      </span>
      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
    </Link>
  )
}

function CategorySection({ catId, viewMode }: { catId: string; viewMode: 'grid' | 'list' }) {
  const [collapsed, setCollapsed] = useState(false)
  const cat = CATEGORIES.find(c => c.id === catId)!
  const tools = getToolsByCategory(catId)
  const Icon = getIcon(cat.icon)
  const gridRef = useScrollReveal<HTMLDivElement>()

  return (
    <section>
      <button
        onClick={() => setCollapsed(c => !c)}
        className="w-full flex items-center gap-3 mb-4 group"
      >
        <div className={cn('rounded-lg p-1.5 bg-muted', CAT_COLORS[catId])}>
          <Icon className={cn('h-4 w-4', CAT_COLORS[catId])} />
        </div>
        <h2 className="text-[15px] font-bold tracking-tight flex-1 text-left">{cat.label}</h2>
        <span className="text-xs font-mono text-muted-foreground bg-muted rounded-full px-2 py-0.5">{tools.length}</span>
        {collapsed
          ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
          : <ChevronUp className="h-4 w-4 text-muted-foreground" />}
      </button>
      {!collapsed && (
        viewMode === 'grid' ? (
          <div ref={gridRef} className="stagger-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {tools.map(tool => <ToolCard key={tool.id} tool={tool} />)}
          </div>
        ) : (
          <div className="space-y-1">
            {tools.map(tool => <ToolListRow key={tool.id} tool={tool} />)}
          </div>
        )
      )}
    </section>
  )
}

export default function AllToolsPage() {
  const [searchParams] = useSearchParams()
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [sort, setSort] = useState<SortKey>(() => {
    const s = searchParams.get('sort')
    return (s === 'az' || s === 'za' || s === 'new') ? s : 'default'
  })
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const { query, setQuery, results, hasQuery } = useSearch()
  const gridRef = useScrollReveal<HTMLDivElement>()
  const allTools = getAllTools()
  const totalUsage = useMemo(() => getTotalUsage(), [])

  function handleCategoryChange(cat: string) {
    setActiveCategory(cat); setSort('default'); setQuery('')
  }

  const displayed = useMemo(() => {
    let list = hasQuery
      ? results
      : activeCategory === 'all' ? allTools : allTools.filter(t => t.category === activeCategory)
    if (sort === 'az') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === 'za') list = [...list].sort((a, b) => b.name.localeCompare(a.name))
    else if (sort === 'new') list = [...list].sort((a, b) => (isToolNew(b) ? 1 : 0) - (isToolNew(a) ? 1 : 0))
    return list
  }, [hasQuery, results, activeCategory, allTools, sort])

  const showGrouped = !hasQuery && activeCategory === 'all' && sort === 'default'

  return (
    <div className="animate-fade-in pb-20 md:pb-0">
      {/* Header */}
      <div className="relative px-6 pt-8 pb-7 border-b overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-violet-50/30 dark:from-blue-950/20 dark:via-transparent dark:to-violet-950/20 pointer-events-none" />
        <div className="relative flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none">All Tools</h1>
            <p className="text-muted-foreground mt-2 text-[14px]">
              <span className="font-semibold text-foreground">{allTools.length}</span> tools — all running locally in your browser.
            </p>
          </div>
          {totalUsage > 0 && (
            <div className="flex items-center gap-1.5 rounded-full border border-violet-200/60 dark:border-violet-800/30 bg-violet-50 dark:bg-violet-950/30 px-3 py-1.5 text-[12px] font-medium text-violet-700 dark:text-violet-400">
              <Zap className="h-3 w-3" />
              <span className="tabular-nums font-bold">{totalUsage.toLocaleString()}</span> total uses by you
            </div>
          )}
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Search + sort + view toggle */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search tools…" className="pl-9" value={query} onChange={e => setQuery(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0" />
            <select value={sort} onChange={e => setSort(e.target.value as SortKey)}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <div className="flex items-center rounded-md border border-input overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={cn('flex items-center justify-center h-9 w-9 transition-colors', viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-accent')}
                title="Grid view"
              ><LayoutGrid className="h-4 w-4" /></button>
              <button
                onClick={() => setViewMode('list')}
                className={cn('flex items-center justify-center h-9 w-9 transition-colors', viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-accent')}
                title="List view"
              ><List className="h-4 w-4" /></button>
            </div>
          </div>
        </div>

        {/* Category filter pills — horizontal scroll on mobile */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none -mx-6 px-6 sm:mx-0 sm:px-0 sm:flex-wrap">
          <button onClick={() => handleCategoryChange('all')}
            className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-colors ${activeCategory === 'all' ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
            All <span className="opacity-60 text-xs">{allTools.length}</span>
          </button>
          {CATEGORIES.map(cat => {
            const CatIcon = getIcon(cat.icon)
            const count = allTools.filter(t => t.category === cat.id).length
            const active = activeCategory === cat.id
            return (
              <button key={cat.id} onClick={() => handleCategoryChange(cat.id)}
                className={cn('shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-colors', active ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50')}>
                <CatIcon className={cn('h-3.5 w-3.5', active ? 'opacity-90' : CAT_COLORS[cat.id])} />
                {cat.label} <span className="opacity-60 text-xs">{count}</span>
              </button>
            )
          })}
        </div>

        {/* Grouped view — default state */}
        {showGrouped ? (
          <div className="space-y-10">
            {CATEGORIES.map(cat => <CategorySection key={cat.id} catId={cat.id} viewMode={viewMode} />)}
          </div>
        ) : displayed.length === 0 ? (
          <EmptyState title="No tools found" description={`No results for "${query}". Try a different search term.`} />
        ) : (
          <>
            {(hasQuery || activeCategory !== 'all') && (
              <p className="text-sm text-muted-foreground">Showing {displayed.length} of {allTools.length} tools</p>
            )}
            {viewMode === 'grid' ? (
              <div ref={gridRef} className="stagger-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {displayed.map(tool => <ToolCard key={tool.id} tool={tool} />)}
              </div>
            ) : (
              <div className="space-y-1">
                {displayed.map(tool => <ToolListRow key={tool.id} tool={tool} />)}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
