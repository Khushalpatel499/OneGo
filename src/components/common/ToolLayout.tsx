import { Link } from 'react-router-dom'
import { ChevronRight, Home, TrendingUp, Clock } from 'lucide-react'
import { PrivacyNotice } from '@/components/common/PrivacyNotice'
import { RelatedTools } from '@/components/common/RelatedTools'
import { ShareButton } from '@/components/common/ShareButton'
import { FavoriteButton } from '@/components/common/FavoriteButton'
import { ToolFeedback } from '@/components/common/ToolFeedback'
import { CATEGORIES } from '@/registry/tool-categories'
import { getToolById } from '@/registry/tool-registry'
import { getRecentToolIds } from '@/lib/recentTools'
import { getIcon } from '@/lib/icons'
import { useHead } from '@/hooks/useHead'
import { useToolUsage } from '@/hooks/useToolUsage'
import { cn } from '@/lib/utils'
import type { ToolMeta } from '@/types'

interface ToolLayoutProps {
  toolId: string
  name: string
  description: string
  category: string
  children: React.ReactNode
}

const CAT_HEADER: Record<string, { gradient: string; iconBg: string; iconColor: string }> = {
  images:    { gradient: 'from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/20',   iconBg: 'bg-violet-100 dark:bg-violet-900/50',   iconColor: 'text-violet-600 dark:text-violet-400' },
  pdf:       { gradient: 'from-red-50 to-rose-50 dark:from-red-950/30 dark:to-rose-950/20',             iconBg: 'bg-red-100 dark:bg-red-900/50',           iconColor: 'text-red-600 dark:text-red-400' },
  developer: { gradient: 'from-blue-50 to-sky-50 dark:from-blue-950/30 dark:to-sky-950/20',             iconBg: 'bg-blue-100 dark:bg-blue-900/50',         iconColor: 'text-blue-600 dark:text-blue-400' },
  data:      { gradient: 'from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/20',   iconBg: 'bg-emerald-100 dark:bg-emerald-900/50',   iconColor: 'text-emerald-600 dark:text-emerald-400' },
  files:     { gradient: 'from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/20',     iconBg: 'bg-orange-100 dark:bg-orange-900/50',     iconColor: 'text-orange-600 dark:text-orange-400' },
  text:      { gradient: 'from-pink-50 to-fuchsia-50 dark:from-pink-950/30 dark:to-fuchsia-950/20',     iconBg: 'bg-pink-100 dark:bg-pink-900/50',         iconColor: 'text-pink-600 dark:text-pink-400' },
  math:      { gradient: 'from-cyan-50 to-sky-50 dark:from-cyan-950/30 dark:to-sky-950/20',             iconBg: 'bg-cyan-100 dark:bg-cyan-900/50',         iconColor: 'text-cyan-600 dark:text-cyan-400' },
  security:  { gradient: 'from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20',     iconBg: 'bg-emerald-100 dark:bg-emerald-900/50',   iconColor: 'text-emerald-600 dark:text-emerald-400' },
  network:   { gradient: 'from-sky-50 to-blue-50 dark:from-sky-950/30 dark:to-blue-950/20',             iconBg: 'bg-sky-100 dark:bg-sky-900/50',           iconColor: 'text-sky-600 dark:text-sky-400' },
  finance:   { gradient: 'from-yellow-50 to-amber-50 dark:from-yellow-950/30 dark:to-amber-950/20',     iconBg: 'bg-yellow-100 dark:bg-yellow-900/50',     iconColor: 'text-yellow-600 dark:text-yellow-400' },
}

const CAT_AMBIENT: Record<string, string> = {
  images:    'bg-violet-50/40 dark:bg-violet-950/10',
  pdf:       'bg-red-50/40 dark:bg-red-950/10',
  developer: 'bg-blue-50/40 dark:bg-blue-950/10',
  data:      'bg-emerald-50/40 dark:bg-emerald-950/10',
  files:     'bg-orange-50/40 dark:bg-orange-950/10',
  text:      'bg-pink-50/40 dark:bg-pink-950/10',
  math:      'bg-cyan-50/40 dark:bg-cyan-950/10',
  security:  'bg-emerald-50/40 dark:bg-emerald-950/10',
  network:   'bg-sky-50/40 dark:bg-sky-950/10',
  finance:   'bg-yellow-50/40 dark:bg-yellow-950/10',
}

const CAT_ICON_BG: Record<string, string> = {
  images: 'bg-violet-100 dark:bg-violet-900/30', pdf: 'bg-red-100 dark:bg-red-900/30',
  developer: 'bg-blue-100 dark:bg-blue-900/30', data: 'bg-emerald-100 dark:bg-emerald-900/30',
  files: 'bg-orange-100 dark:bg-orange-900/30', text: 'bg-pink-100 dark:bg-pink-900/30',
  math: 'bg-cyan-100 dark:bg-cyan-900/30', security: 'bg-emerald-100 dark:bg-emerald-900/30',
  network: 'bg-sky-100 dark:bg-sky-900/30',
  finance: 'bg-yellow-100 dark:bg-yellow-900/30',
}
const CAT_ICON_COLOR: Record<string, string> = {
  images: 'text-violet-600 dark:text-violet-400', pdf: 'text-red-600 dark:text-red-400',
  developer: 'text-blue-600 dark:text-blue-400', data: 'text-emerald-600 dark:text-emerald-400',
  files: 'text-orange-600 dark:text-orange-400', text: 'text-pink-600 dark:text-pink-400',
  math: 'text-cyan-600 dark:text-cyan-400', security: 'text-emerald-600 dark:text-emerald-400',
  network: 'text-sky-600 dark:text-sky-400',
  finance: 'text-yellow-600 dark:text-yellow-400',
}

export function ToolLayout({ toolId, name, description, category, children }: ToolLayoutProps) {
  const cat = CATEGORIES.find(c => c.id === category)
  const Icon = getIcon(cat?.icon ?? '')
  const theme = CAT_HEADER[category] ?? { gradient: 'from-primary/5 to-primary/10', iconBg: 'bg-primary/10', iconColor: 'text-primary' }
  const ambient = CAT_AMBIENT[category] ?? ''
  const usageCount = useToolUsage(toolId)
  useHead({ title: name, description })

  const historyTools = getRecentToolIds()
    .filter(id => id !== toolId)
    .slice(0, 3)
    .map(id => getToolById(id))
    .filter(Boolean) as ToolMeta[]

  return (
    <div className={cn('animate-fade-in pb-20 md:pb-0 min-h-screen transition-colors duration-300', ambient)}>
      {/* Color-themed header band */}
      <div className={cn('relative border-b overflow-hidden bg-gradient-to-br', theme.gradient)}>
        <div className="mx-auto max-w-5xl px-6 py-5">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
            <Link to="/" className="hover:text-foreground transition-colors flex items-center gap-1">
              <Home className="h-3 w-3" />Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link to={`/category/${category}`} className="hover:text-foreground transition-colors capitalize">
              {cat?.label ?? category}
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium truncate">{name}</span>
          </nav>

          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className={cn('rounded-xl p-2.5 shrink-0 shadow-sm ring-1 ring-black/5 dark:ring-white/5', theme.iconBg)}>
                <Icon className={cn('h-5 w-5', theme.iconColor)} />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">{name}</h1>
                <p className="text-muted-foreground text-[13px] mt-0.5 max-w-xl leading-relaxed">{description}</p>
                {usageCount > 1 && (
                  <div className="flex items-center gap-1 mt-1.5 text-[11px] text-muted-foreground">
                    <TrendingUp className="h-3 w-3" />
                    <span>Used <span className="font-semibold text-foreground tabular-nums">{usageCount.toLocaleString()}</span>× by you</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <FavoriteButton toolId={toolId} />
              <ShareButton name={name} description={description} />
            </div>
          </div>
        </div>
      </div>

      {/* Tool content */}
      <div className="mx-auto max-w-5xl px-6 py-6 space-y-6">
        <PrivacyNotice />
        <div>{children}</div>
        <div className="border-t pt-6 space-y-6">
          <ToolFeedback toolId={toolId} />
          <RelatedTools toolId={toolId} />
          {historyTools.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <p className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">Your history</p>
              </div>
              <div className="space-y-1">
                {historyTools.map(t => {
                  const HIcon = getIcon(t.icon)
                  return (
                    <Link key={t.id} to={t.route}
                      className="group flex items-center gap-3 rounded-lg border bg-card/80 px-3 py-2.5 transition-all hover:border-primary/30 hover:bg-accent/30">
                      <div className={cn('rounded-md p-1.5 shrink-0', CAT_ICON_BG[t.category] ?? 'bg-muted')}>
                        <HIcon className={cn('h-3.5 w-3.5', CAT_ICON_COLOR[t.category] ?? 'text-muted-foreground')} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium truncate">{t.name}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{t.description}</p>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors shrink-0" />
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
