import { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import Fuse from 'fuse.js'
import { getAllTools } from '@/registry/tool-registry'
import type { ToolMeta } from '@/types'

const fuse = new Fuse(getAllTools(), {
  keys: [
    { name: 'name', weight: 3 },
    { name: 'keywords', weight: 2 },
    { name: 'description', weight: 1 },
    { name: 'category', weight: 1 },
  ],
  threshold: 0.35,
  includeScore: true,
  includeMatches: true,
})

export interface SearchResult {
  item: ToolMeta
  matches?: { key?: string; indices: readonly [number, number][] }[]
}

export function useSearch(debounceMs = 200) {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const [debouncedQuery, setDebouncedQuery] = useState(() => searchParams.get('q') ?? '')

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), debounceMs)
    return () => clearTimeout(t)
  }, [query, debounceMs])

  const rawResults = useMemo(() => {
    if (!debouncedQuery.trim()) return []
    return fuse.search(debouncedQuery)
  }, [debouncedQuery])

  const results: ToolMeta[] = useMemo(() => rawResults.map(r => r.item), [rawResults])

  return { query, setQuery, results, rawResults, hasQuery: debouncedQuery.trim().length > 0 }
}
