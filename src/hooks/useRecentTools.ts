import { useState, useEffect } from 'react'
import { getRecentToolIds, recordToolVisit } from '@/lib/recentTools'
import { getToolById } from '@/registry/tool-registry'
import type { ToolMeta } from '@/types'

export function useRecentTools() {
  const [recentTools, setRecentTools] = useState<ToolMeta[]>([])

  useEffect(() => {
    const ids = getRecentToolIds()
    setRecentTools(ids.map(id => getToolById(id)).filter(Boolean) as ToolMeta[])
  }, [])

  function record(toolId: string) {
    recordToolVisit(toolId)
    const ids = getRecentToolIds()
    setRecentTools(ids.map(id => getToolById(id)).filter(Boolean) as ToolMeta[])
  }

  return { recentTools, record }
}
