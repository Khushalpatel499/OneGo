import { memo, useRef, useCallback } from 'react'
import { useRipple } from '@/hooks/useRipple'
import { Link } from 'react-router-dom'
import { ArrowRight, Wifi } from 'lucide-react'
import * as Tooltip from '@radix-ui/react-tooltip'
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
  shadow: string
}> = {
  images:    { band: 'from-violet-50 to-purple-50',   bandDark: 'dark:from-violet-950/40 dark:to-purple-950/40',   icon: 'bg-violet-100 dark:bg-violet-900/50',   iconText: 'text-violet-600 dark:text-violet-400',   accent: 'group-hover:text-violet-600 dark:group-hover:text-violet-400',   shadow: 'rgba(109,40,217,0.22)' },
  pdf:       { band: 'from-red-50 to-rose-50',         bandDark: 'dark:from-red-950/40 dark:to-rose-950/40',         icon: 'bg-red-100 dark:bg-red-900/50',           iconText: 'text-red-600 dark:text-red-400',           accent: 'group-hover:text-red-600 dark:group-hover:text-red-400',           shadow: 'rgba(220,38,38,0.22)' },
  developer: { band: 'from-blue-50 to-sky-50',         bandDark: 'dark:from-blue-950/40 dark:to-sky-950/40',         icon: 'bg-blue-100 dark:bg-blue-900/50',         iconText: 'text-blue-600 dark:text-blue-400',         accent: 'group-hover:text-blue-600 dark:group-hover:text-blue-400',         shadow: 'rgba(37,99,235,0.22)' },
  data:      { band: 'from-emerald-50 to-green-50',    bandDark: 'dark:from-emerald-950/40 dark:to-green-950/40',    icon: 'bg-emerald-100 dark:bg-emerald-900/50',   iconText: 'text-emerald-600 dark:text-emerald-400',   accent: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400',   shadow: 'rgba(5,150,105,0.22)' },
  files:     { band: 'from-orange-50 to-amber-50',     bandDark: 'dark:from-orange-950/40 dark:to-amber-950/40',     icon: 'bg-orange-100 dark:bg-orange-900/50',     iconText: 'text-orange-600 dark:text-orange-400',     accent: 'group-hover:text-orange-600 dark:group-hover:text-orange-400',     shadow: 'rgba(234,88,12,0.22)' },
  text:      { band: 'from-pink-50 to-fuchsia-50',     bandDark: 'dark:from-pink-950/40 dark:to-fuchsia-950/40',     icon: 'bg-pink-100 dark:bg-pink-900/50',         iconText: 'text-pink-600 dark:text-pink-400',         accent: 'group-hover:text-pink-600 dark:group-hover:text-pink-400',         shadow: 'rgba(219,39,119,0.22)' },
  math:      { band: 'from-cyan-50 to-sky-50',          bandDark: 'dark:from-cyan-950/40 dark:to-sky-950/40',          icon: 'bg-cyan-100 dark:bg-cyan-900/50',         iconText: 'text-cyan-600 dark:text-cyan-400',         accent: 'group-hover:text-cyan-600 dark:group-hover:text-cyan-400',         shadow: 'rgba(8,145,178,0.22)' },
  security:  { band: 'from-emerald-50 to-teal-50',      bandDark: 'dark:from-emerald-950/40 dark:to-teal-950/40',      icon: 'bg-emerald-100 dark:bg-emerald-900/50',   iconText: 'text-emerald-600 dark:text-emerald-400',   accent: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400',   shadow: 'rgba(5,150,105,0.22)' },
  network:   { band: 'from-sky-50 to-blue-50',          bandDark: 'dark:from-sky-950/40 dark:to-blue-950/40',          icon: 'bg-sky-100 dark:bg-sky-900/50',           iconText: 'text-sky-600 dark:text-sky-400',           accent: 'group-hover:text-sky-600 dark:group-hover:text-sky-400',           shadow: 'rgba(14,165,233,0.22)' },
  finance:   { band: 'from-yellow-50 to-amber-50',       bandDark: 'dark:from-yellow-950/40 dark:to-amber-950/40',       icon: 'bg-yellow-100 dark:bg-yellow-900/50',     iconText: 'text-yellow-600 dark:text-yellow-400',     accent: 'group-hover:text-yellow-600 dark:group-hover:text-yellow-400',     shadow: 'rgba(202,138,4,0.22)' },
}

const FALLBACK = { band: 'from-primary/5 to-primary/10', bandDark: '', icon: 'bg-primary/10', iconText: 'text-primary', accent: 'group-hover:text-primary', shadow: 'rgba(109,40,217,0.2)' }

export const ToolCard = memo(function ToolCard({ tool, compact = false }: ToolCardProps) {
  const Icon = getIcon(tool.icon)
  const showNew = isToolNew(tool)
  const s = CATEGORY_STYLES[tool.category] ?? FALLBACK

  const ripple = useRipple<HTMLAnchorElement>()
  const cardRef = ripple.ref
  const onMouseMove = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = cardRef.current
    if (!el) return
    const { left, top, width, height } = el.getBoundingClientRect()
    const rx = ((e.clientY - top)  / height - 0.5) * -10
    const ry = ((e.clientX - left) / width  - 0.5) *  10
    el.style.setProperty('--rx', `${rx}deg`)
    el.style.setProperty('--ry', `${ry}deg`)
  }, [])
  const onMouseLeave = useCallback(() => {
    const el = cardRef.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }, [])

  if (compact) {
    return (
      <Tooltip.Provider delayDuration={400}>
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <Link
              to={tool.route}
              className="group flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 card-shadow card-shadow-hover transition-all hover:border-primary/30 hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <div className={cn('rounded-lg p-1.5 shrink-0', s.icon)}>
                <Icon className={cn('h-3.5 w-3.5', s.iconText)} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium leading-tight truncate">{tool.name}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1 leading-relaxed">{tool.description}</p>
              </div>
              {showNew && <ToolBadge variant="new" />}
            </Link>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content
              side="top" align="center" sideOffset={6}
              className="z-50 max-w-[220px] rounded-lg border bg-popover px-3 py-2 text-xs shadow-xl animate-slide-up"
            >
              <p className="font-medium mb-0.5">{tool.name}</p>
              <p className="text-muted-foreground leading-relaxed">{tool.description}</p>
              <Tooltip.Arrow className="fill-border" />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </Tooltip.Provider>
    )
  }

  return (
    <Link
      ref={cardRef}
      to={tool.route}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onPointerDown={ripple.onPointerDown}
      style={{ '--shadow-color': s.shadow } as React.CSSProperties}
      className="group flex flex-col rounded-xl border bg-card overflow-hidden card-shadow tilt-card grad-border holo-card card-color-shadow transition-[box-shadow,border-color,transform] hover:border-primary/30 active:scale-[0.98]"
    >
      {/* Gradient preview band */}
      <div className={cn('relative flex items-center justify-center h-[110px] bg-gradient-to-br band-dots', s.band, s.bandDark)}>
        <div className="shimmer-hover" />
        <div className={cn('icon-bounce rounded-xl p-3 shadow-sm ring-1 ring-black/5 dark:ring-white/5', s.icon)}>
          <Icon className={cn('h-6 w-6', s.iconText)} />
        </div>
        {/* Top row: category + badges */}
        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground/70 capitalize">{tool.category}</span>
          <div className="flex gap-1 items-center">
            {tool.requiresNetwork && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-sky-100 dark:bg-sky-900/40 border border-sky-200/60 dark:border-sky-800/30 px-1.5 py-0.5 text-[9px] font-semibold text-sky-600 dark:text-sky-400">
                <Wifi className="h-2.5 w-2.5" />Online
              </span>
            )}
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
