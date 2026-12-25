import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, ArrowRight } from 'lucide-react'
import { getAllTools } from '@/registry/tool-registry'
import { getIcon } from '@/lib/icons'
import { cn } from '@/lib/utils'
import { useHead } from '@/hooks/useHead'

const CAT_COLOR: Record<string, string> = {
  images: 'text-violet-600 dark:text-violet-400', pdf: 'text-red-600 dark:text-red-400',
  developer: 'text-blue-600 dark:text-blue-400', data: 'text-emerald-600 dark:text-emerald-400',
  files: 'text-orange-600 dark:text-orange-400', text: 'text-pink-600 dark:text-pink-400',
  math: 'text-cyan-600 dark:text-cyan-400', security: 'text-emerald-600 dark:text-emerald-400',
  network: 'text-sky-600 dark:text-sky-400', finance: 'text-yellow-600 dark:text-yellow-400',
}
const CAT_BG: Record<string, string> = {
  images: 'bg-violet-100 dark:bg-violet-900/30', pdf: 'bg-red-100 dark:bg-red-900/30',
  developer: 'bg-blue-100 dark:bg-blue-900/30', data: 'bg-emerald-100 dark:bg-emerald-900/30',
  files: 'bg-orange-100 dark:bg-orange-900/30', text: 'bg-pink-100 dark:bg-pink-900/30',
  math: 'bg-cyan-100 dark:bg-cyan-900/30', security: 'bg-emerald-100 dark:bg-emerald-900/30',
  network: 'bg-sky-100 dark:bg-sky-900/30', finance: 'bg-yellow-100 dark:bg-yellow-900/30',
}

function monthLabel(iso: string) {
  const [y, m] = iso.split('-')
  return new Date(+y, +m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

export default function ChangelogPage() {
  useHead({ title: 'Changelog', description: 'See all tools added to OneGo, grouped by release month.' })

  const grouped = useMemo(() => {
    const tools = getAllTools().filter(t => t.isNew && t.newUntil)
    const map = new Map<string, typeof tools>()
    tools.forEach(t => {
      const key = t.newUntil!.slice(0, 7) // YYYY-MM
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(t)
    })
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]))
  }, [])

  return (
    <div className="animate-fade-in pb-20 md:pb-0">
      <div className="relative px-6 pt-8 pb-6 border-b overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 via-transparent to-violet-50/30 dark:from-emerald-950/20 dark:via-transparent dark:to-violet-950/20 pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-violet-500" />
            <h1 className="text-3xl font-extrabold tracking-tight">Changelog</h1>
          </div>
          <p className="text-muted-foreground text-sm">Every tool added to OneGo, grouped by release month.</p>
        </div>
      </div>

      <div className="px-6 py-6 max-w-3xl space-y-10">
        {grouped.map(([month, tools]) => (
          <div key={month} className="relative pl-6 border-l-2 border-primary/20">
            {/* Timeline dot */}
            <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
            </div>

            <div className="mb-3">
              <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{monthLabel(month + '-01')}</span>
              <span className="ml-2 text-[11px] text-muted-foreground">· {tools.length} tool{tools.length > 1 ? 's' : ''}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {tools.map(tool => {
                const Icon = getIcon(tool.icon)
                return (
                  <Link key={tool.id} to={tool.route}
                    className="group flex items-center gap-3 rounded-xl border bg-card px-4 py-3 hover:border-primary/30 hover:bg-accent/30 transition-all">
                    <div className={cn('rounded-lg p-1.5 shrink-0', CAT_BG[tool.category] ?? 'bg-muted')}>
                      <Icon className={cn('h-3.5 w-3.5', CAT_COLOR[tool.category] ?? 'text-muted-foreground')} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold truncate">{tool.name}</p>
                      <p className="text-[11px] text-muted-foreground capitalize">{tool.category}</p>
                    </div>
                    <ArrowRight size={13} className="text-muted-foreground/30 group-hover:text-primary transition-colors shrink-0" />
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
