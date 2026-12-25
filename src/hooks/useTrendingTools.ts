import { useMemo } from 'react'
import { getAllTools } from '@/registry/tool-registry'
import type { ToolMeta } from '@/types'

const KEY = 'tool-usage'

function getUsageMap(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} }
}

export function getTrendingTools(limit = 6): ToolMeta[] {
  const usage = getUsageMap()
  return getAllTools()
    .filter(t => (usage[t.id] ?? 0) > 0)
    .sort((a, b) => (usage[b.id] ?? 0) - (usage[a.id] ?? 0))
    .slice(0, limit)
}

export function useTrendingTools(limit = 6): ToolMeta[] {
  return useMemo(() => getTrendingTools(limit), [limit])
}
