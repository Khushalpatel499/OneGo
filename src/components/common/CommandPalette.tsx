import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X, Clock, Heart, ArrowRight } from 'lucide-react'
import { useSearch } from '@/hooks/useSearch'
import { useRecentTools } from '@/hooks/useRecentTools'
import { useFavorites } from '@/hooks/useFavorites'
import { cn, isToolNew } from '@/lib/utils'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

const CATEGORY_COLORS: Record<string, string> = {
  images: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  pdf: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  developer: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  data: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  text: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
  files: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
}

type Tab = 'recent' | 'favorites'

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate()
  const { query, setQuery, results, hasQuery } = useSearch()
  const { recentTools } = useRecentTools()
  const { favoriteTools } = useFavorites()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)
  const [tab, setTab] = useState<Tab>('recent')

  const displayTools = hasQuery
    ? results.slice(0, 10)
    : tab === 'recent' ? recentTools.slice(0, 8) : favoriteTools.slice(0, 8)

  const emptyMsg = hasQuery
    ? `No tools found for "${query}"`
    : tab === 'recent' ? 'No recently used tools yet.' : 'No saved tools yet. Click ♥ on any tool to save it.'

  useEffect(() => {
    if (open) { setTimeout(() => inputRef.current?.focus(), 30); setActiveIdx(0) }
    else setQuery('')
  }, [open, setQuery])

  useEffect(() => { setActiveIdx(0) }, [displayTools.length, tab])

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { onClose(); return }
      if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, displayTools.length - 1)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)) }
      if (e.key === 'Enter' && displayTools[activeIdx]) { navigate(displayTools[activeIdx].route); onClose() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, activeIdx, displayTools, navigate, onClose])

  useEffect(() => {
    const el = listRef.current?.children[activeIdx] as HTMLElement | undefined
    el?.scrollIntoView({ block: 'nearest' })
  }, [activeIdx])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-xl rounded-2xl border bg-background shadow-2xl overflow-hidden animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search tools…"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            autoComplete="off"
            spellCheck={false}
          />
          <div className="flex items-center gap-2">
            <kbd className="hidden sm:inline-flex h-5 items-center rounded border bg-muted px-1.5 text-[10px] font-medium text-muted-foreground">ESC</kbd>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tabs — only shown when no query */}
        {!hasQuery && (
          <div className="flex border-b">
            {([['recent', Clock, 'Recent'], ['favorites', Heart, 'Saved']] as const).map(([t, Icon, label]) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 text-xs font-medium border-b-2 transition-colors',
                  tab === t
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="h-3 w-3" />
                {label}
                {t === 'favorites' && favoriteTools.length > 0 && (
                  <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px]">{favoriteTools.length}</span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Results */}
        <div className="max-h-[360px] overflow-y-auto scrollbar-thin">
          {displayTools.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">{emptyMsg}</div>
          ) : (
            <>
              {hasQuery && (
                <div className="px-4 pt-3 pb-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    {results.length} result{results.length !== 1 ? 's' : ''}
                  </span>
                </div>
              )}
              <ul ref={listRef} className="pb-2">
                {displayTools.map((tool, i) => (
                  <li key={tool.id}>
                    <button
                      className={cn(
                        'w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors',
                        i === activeIdx ? 'bg-accent' : 'hover:bg-accent/50'
                      )}
                      onMouseEnter={() => setActiveIdx(i)}
                      onClick={() => { navigate(tool.route); onClose() }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-medium truncate">{tool.name}</span>
                        <span className={cn('text-xs px-1.5 py-0.5 rounded-full shrink-0', CATEGORY_COLORS[tool.category] ?? 'bg-muted text-muted-foreground')}>
                          {tool.category}
                        </span>
                        {isToolNew(tool) && <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">NEW</span>}
                      </div>
                      <ArrowRight className={cn('h-3.5 w-3.5 text-muted-foreground shrink-0 transition-opacity', i === activeIdx ? 'opacity-100' : 'opacity-0')} />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t px-4 py-2 flex items-center gap-4 text-xs text-muted-foreground bg-muted/30">
          <span className="flex items-center gap-1"><kbd className="rounded border bg-background px-1 py-0.5 text-[10px]">↑↓</kbd> navigate</span>
          <span className="flex items-center gap-1"><kbd className="rounded border bg-background px-1 py-0.5 text-[10px]">↵</kbd> open</span>
          <span className="flex items-center gap-1"><kbd className="rounded border bg-background px-1 py-0.5 text-[10px]">ESC</kbd> close</span>
          <span className="ml-auto flex items-center gap-1"><kbd className="rounded border bg-background px-1 py-0.5 text-[10px]">?</kbd> shortcuts</span>
        </div>
      </div>
    </div>
  )
}
