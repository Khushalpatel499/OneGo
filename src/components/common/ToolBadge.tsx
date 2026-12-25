import React from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

type BadgeVariant = 'new' | 'featured' | 'popular'

const STYLES: Record<BadgeVariant, string> = {
  new: 'badge-pulse-ring bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
  featured: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-400',
  popular: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
}

const LABELS: Record<BadgeVariant, React.ReactNode> = {
  new: 'New',
  featured: <><Star className="h-2.5 w-2.5 fill-current" /> Featured</>,
  popular: '🔥 Popular',
}

interface ToolBadgeProps {
  variant: BadgeVariant
  className?: string
}

export function ToolBadge({ variant, className }: ToolBadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none',
      STYLES[variant],
      className
    )}>
      {LABELS[variant]}
    </span>
  )
}
