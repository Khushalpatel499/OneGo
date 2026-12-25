import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Flame, Zap, BarChart2, Clock, Trophy, ArrowRight } from 'lucide-react'
import { getAllTools } from '@/registry/tool-registry'
import { getRecentEntries } from '@/lib/recentTools'
import { getTotalUsage, getStreak } from '@/hooks/useToolUsage'
import { getIcon } from '@/lib/icons'
import { cn } from '@/lib/utils'
import { useHead } from '@/hooks/useHead'

const CAT_COLOR: Record<string, string> = {
  images: 'bg-violet-500', pdf: 'bg-red-500', developer: 'bg-blue-500',
  data: 'bg-emerald-500', files: 'bg-orange-500', text: 'bg-pink-500',
  math: 'bg-cyan-500', security: 'bg-emerald-600', network: 'bg-sky-500', finance: 'bg-yellow-500',
}

function getUsageMap(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem('tool-usage') ?? '{}') } catch { return {} }
}

function getHeatmapData(): { date: string; count: number }[] {
  // Build 52 weeks × 7 days grid from usage timestamps stored in recent tools
  const days: Record<string, number> = {}
  try {
    const raw = JSON.parse(localStorage.getItem('onego_recent_tools') ?? '[]')
    if (Array.isArray(raw)) {
      raw.forEach((e: { ts?: number }) => {
        if (e.ts) {
          const d = new Date(e.ts).toDateString()
          days[d] = (days[d] ?? 0) + 1
        }
      })
    }
  } catch { /* empty */ }

  const result: { date: string; count: number }[] = []
  const today = new Date()
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toDateString()
    result.push({ date: key, count: days[key] ?? 0 })
  }
  return result
}

export default function DashboardPage() {
  useHead({ title: 'My Dashboard', description: 'Your personal tool usage stats, streak and activity.' })

  const allTools = getAllTools()
  const usageMap = useMemo(getUsageMap, [])
  const totalUsage = useMemo(getTotalUsage, [])
  const streak = useMemo(getStreak, [])
  const heatmap = useMemo(getHeatmapData, [])
  const recentEntries = useMemo(getRecentEntries, [])

  const topTools = useMemo(() =>
    Object.entries(usageMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([id, count]) => ({ tool: allTools.find(t => t.id === id), count }))
      .filter(x => x.tool),
    [usageMap, allTools]
  )

  const uniqueTools = Object.keys(usageMap).length
  const maxDay = Math.max(...heatmap.map(d => d.count), 1)

  const MILESTONES = [10, 25, 50, 100, 250, 500]
  const nextMilestone = MILESTONES.find(m => m > totalUsage) ?? null
  const prevMilestone = [...MILESTONES].reverse().find(m => m <= totalUsage) ?? 0
  const progress = nextMilestone
    ? Math.round(((totalUsage - prevMilestone) / (nextMilestone - prevMilestone)) * 100)
    : 100

  // Group heatmap into weeks
  const weeks: { date: string; count: number }[][] = []
  for (let i = 0; i < heatmap.length; i += 7) weeks.push(heatmap.slice(i, i + 7))

  return (
    <div className="animate-fade-in pb-20 md:pb-0">
      {/* Header */}
      <div className="relative px-6 pt-8 pb-6 border-b overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-50/50 via-transparent to-cyan-50/30 dark:from-violet-950/20 dark:via-transparent dark:to-cyan-950/20 pointer-events-none" />
        <div className="relative">
          <h1 className="text-3xl font-extrabold tracking-tight">My Dashboard</h1>
          <p className="text-muted-foreground mt-1 text-sm">Your personal tool usage stats — stored locally, never uploaded.</p>
        </div>
      </div>

      <div className="px-6 py-6 space-y-8 max-w-4xl">

        {totalUsage === 0 ? (
          <div className="rounded-xl border bg-card p-10 text-center space-y-3">
            <p className="text-4xl">🚀</p>
            <p className="font-semibold text-lg">No activity yet</p>
            <p className="text-sm text-muted-foreground">Start using tools and your stats will appear here.</p>
            <Link to="/tools" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline mt-2">
              Browse all tools <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard icon={Zap} label="Total uses" value={totalUsage.toLocaleString()} color="text-violet-600 dark:text-violet-400" bg="bg-violet-50 dark:bg-violet-950/30" />
              <StatCard icon={Flame} label="Day streak" value={streak > 0 ? `${streak} 🔥` : '0'} color="text-orange-600 dark:text-orange-400" bg="bg-orange-50 dark:bg-orange-950/30" />
              <StatCard icon={BarChart2} label="Tools used" value={String(uniqueTools)} color="text-blue-600 dark:text-blue-400" bg="bg-blue-50 dark:bg-blue-950/30" />
              <StatCard icon={Clock} label="Est. time saved" value={`${Math.round(totalUsage * 2)}m`} color="text-emerald-600 dark:text-emerald-400" bg="bg-emerald-50 dark:bg-emerald-950/30" />
            </div>

            {/* Milestone progress */}
            {nextMilestone && (
              <div className="rounded-xl border bg-card p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trophy size={15} className="text-amber-500" />
                    <span className="text-sm font-semibold">Next milestone: {nextMilestone} uses</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{totalUsage} / {nextMilestone}</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            {/* Activity heatmap */}
            <div className="space-y-2">
              <h2 className="text-sm font-bold">Activity (last 52 weeks)</h2>
              <div className="rounded-xl border bg-card p-4 overflow-x-auto">
                <div className="flex gap-[3px]" style={{ minWidth: weeks.length * 13 }}>
                  {weeks.map((week, wi) => (
                    <div key={wi} className="flex flex-col gap-[3px]">
                      {week.map((day, di) => {
                        const intensity = day.count === 0 ? 0 : Math.ceil((day.count / maxDay) * 4)
                        return (
                          <div key={di} title={`${day.date}: ${day.count} visits`}
                            className={cn('w-[10px] h-[10px] rounded-[2px] transition-colors', {
                              0: 'bg-muted',
                              1: 'bg-violet-200 dark:bg-violet-900/50',
                              2: 'bg-violet-400 dark:bg-violet-700',
                              3: 'bg-violet-500 dark:bg-violet-500',
                              4: 'bg-violet-700 dark:bg-violet-400',
                            }[intensity] ?? 'bg-muted')} />
                        )
                      })}
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 mt-3 justify-end">
                  <span className="text-[10px] text-muted-foreground">Less</span>
                  {[0,1,2,3,4].map(i => (
                    <div key={i} className={cn('w-[10px] h-[10px] rounded-[2px]', {
                      0: 'bg-muted', 1: 'bg-violet-200 dark:bg-violet-900/50',
                      2: 'bg-violet-400 dark:bg-violet-700', 3: 'bg-violet-500',
                      4: 'bg-violet-700 dark:bg-violet-400',
                    }[i])} />
                  ))}
                  <span className="text-[10px] text-muted-foreground">More</span>
                </div>
              </div>
            </div>

            {/* Top tools */}
            {topTools.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-sm font-bold">Your top tools</h2>
                <div className="space-y-1.5">
                  {topTools.map(({ tool, count }, i) => {
                    if (!tool) return null
                    const Icon = getIcon(tool.icon)
                    const maxCount = topTools[0].count
                    return (
                      <Link key={tool.id} to={tool.route}
                        className="group flex items-center gap-3 rounded-xl border bg-card px-4 py-3 hover:border-primary/30 hover:bg-accent/30 transition-all">
                        <span className="text-[11px] font-mono text-muted-foreground w-4 shrink-0">#{i + 1}</span>
                        <div className={cn('rounded-md p-1.5 shrink-0', CAT_COLOR[tool.category]?.replace('bg-', 'bg-').replace('500', '100') ?? 'bg-muted')}>
                          <Icon className={cn('h-3.5 w-3.5', CAT_COLOR[tool.category]?.replace('bg-', 'text-') ?? 'text-muted-foreground')} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-medium truncate">{tool.name}</p>
                          <div className="mt-1 h-1 rounded-full bg-muted overflow-hidden">
                            <div className="h-full rounded-full bg-primary/60 transition-all"
                              style={{ width: `${Math.round((count / maxCount) * 100)}%` }} />
                          </div>
                        </div>
                        <span className="text-xs font-bold text-muted-foreground shrink-0">{count}×</span>
                        <ArrowRight size={13} className="text-muted-foreground/30 group-hover:text-primary transition-colors shrink-0" />
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Recent activity */}
            {recentEntries.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-sm font-bold">Recent activity</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {recentEntries.map(entry => {
                    const tool = allTools.find(t => t.id === entry.id)
                    if (!tool) return null
                    const Icon = getIcon(tool.icon)
                    const ago = entry.ts ? new Date(entry.ts).toLocaleDateString() : ''
                    return (
                      <Link key={entry.id} to={tool.route}
                        className="group flex items-center gap-2 rounded-xl border bg-card px-3 py-2.5 hover:border-primary/30 transition-all">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                          <p className="text-[12px] font-medium truncate">{tool.name}</p>
                          <p className="text-[10px] text-muted-foreground">{ago}</p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color, bg }: { icon: React.ElementType; label: string; value: string; color: string; bg: string }) {
  return (
    <div className="rounded-xl border bg-card p-4 space-y-2">
      <div className={cn('inline-flex rounded-lg p-2', bg)}>
        <Icon className={cn('h-4 w-4', color)} />
      </div>
      <p className="text-xl font-extrabold tabular-nums">{value}</p>
      <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">{label}</p>
    </div>
  )
}
