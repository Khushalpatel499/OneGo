import { memo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { cn, isToolNew } from '@/lib/utils'
import { getIcon } from '@/lib/icons'
import { ToolBadge } from '@/components/common/ToolBadge'
import type { ToolMeta } from '@/types'

interface ToolCardProps {
  tool: ToolMeta
  compact?: boolean
}

const CATEGORY_STYLES: Record<string, {
  band: string
  bandDark: string
  icon: string
  iconText: string
  accent: string
}> = {
  images:    { band: 'from-violet-50 to-purple-50',   bandDark: 'dark:from-violet-950/40 dark:to-purple-950/40',   icon: 'bg-violet-100 dark:bg-violet-900/50',   iconText: 'text-violet-600 dark:text-violet-400',   accent: 'group-hover:text-violet-600 dark:group-hover:text-violet-400' },
  pdf:       { band: 'from-red-50 to-rose-50',         bandDark: 'dark:from-red-950/40 dark:to-rose-950/40',         icon: 'bg-red-100 dark:bg-red-900/50',           iconText: 'text-red-600 dark:text-red-400',           accent: 'group-hover:text-red-600 dark:group-hover:text-red-400' },
  developer: { band: 'from-blue-50 to-sky-50',         bandDark: 'dark:from-blue-950/40 dark:to-sky-950/40',         icon: 'bg-blue-100 dark:bg-blue-900/50',         iconText: 'text-blue-600 dark:text-blue-400',         accent: 'group-hover:text-blue-600 dark:group-hover:text-blue-400' },
  data:      { band: 'from-emerald-50 to-green-50',    bandDark: 'dark:from-emerald-950/40 dark:to-green-950/40',    icon: 'bg-emerald-100 dark:bg-emerald-900/50',   iconText: 'text-emerald-600 dark:text-emerald-400',   accent: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400' },
  files:     { band: 'from-orange-50 to-amber-50',     bandDark: 'dark:from-orange-950/40 dark:to-amber-950/40',     icon: 'bg-orange-100 dark:bg-orange-900/50',     iconText: 'text-orange-600 dark:text-orange-400',     accent: 'group-hover:text-orange-600 dark:group-hover:text-orange-400' },
  text:      { band: 'from-pink-50 to-fuchsia-50',     bandDark: 'dark:from-pink-950/40 dark:to-fuchsia-950/40',     icon: 'bg-pink-100 dark:bg-pink-900/50',         iconText: 'text-pink-600 dark:text-pink-400',         accent: 'group-hover:text-pink-600 dark:group-hover:text-pink-400' },
}

const FALLBACK = { band: 'from-primary/5 to-primary/10', bandDark: '', icon: 'bg-primary/10', iconText: 'text-primary', accent: 'group-hover:text-primary' }

export const ToolCard = memo(function ToolCard({ tool, compact = false }: ToolCardProps) {
  const Icon = getIcon(tool.icon)
  const showNew = isToolNew(tool)
  const s = CATEGORY_STYLES[tool.category] ?? FALLBACK

  if (compact) {
    return (
      <Link
        to={tool.route}
        title={tool.description}
        className="group flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 card-shadow card-shadow-hover transition-all hover:border-primary/30 hover:-translate-y-0.5"
      >
        <div className={cn('rounded-lg p-1.5 shrink-0', s.icon)}>
          <Icon className={cn('h-3.5 w-3.5', s.iconText)} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium leading-tight truncate">{tool.name}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5 capitalize">{tool.category}</p>
        </div>
        {showNew && <ToolBadge variant="new" />}
      </Link>
    )
  }

  return (
    <Link
      to={tool.route}
      className="group flex flex-col rounded-xl border bg-card overflow-hidden card-shadow card-shadow-hover transition-all hover:border-primary/30 hover:-translate-y-1"
    >
      {/* Gradient preview band */}
      <div className={cn('relative flex items-center justify-center h-[80px] bg-gradient-to-br', s.band, s.bandDark)}>
        <div className="shimmer-hover" />
        <div className={cn('rounded-xl p-3 shadow-sm ring-1 ring-black/5 dark:ring-white/5 transition-transform duration-300 group-hover:scale-110', s.icon)}>
          <Icon className={cn('h-6 w-6', s.iconText)} />
        </div>
        {/* Top row: category + badges */}
        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground/70 capitalize">{tool.category}</span>
          <div className="flex gap-1">
            {showNew && <ToolBadge variant="new" />}
            {tool.featured && !showNew && <ToolBadge variant="featured" />}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4">
        <p className="text-[14px] font-semibold leading-snug">{tool.name}</p>
        <p className="text-[12px] text-muted-foreground mt-1.5 line-clamp-2 flex-1 leading-relaxed">{tool.description}</p>
        <div className={cn('flex items-center gap-1 mt-3.5 text-[12px] font-semibold text-muted-foreground transition-colors', s.accent)}>
          Open tool <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  )
})
