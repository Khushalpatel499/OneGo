import { useState, useEffect, useMemo } from 'react'
import { searchTools } from '@/registry/tool-registry'
import type { ToolMeta } from '@/types'

export function useSearch(debounceMs = 200) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), debounceMs)
    return () => clearTimeout(t)
  }, [query, debounceMs])

  const results: ToolMeta[] = useMemo(() => searchTools(debouncedQuery), [debouncedQuery])

  return { query, setQuery, results, hasQuery: debouncedQuery.length > 0 }
}
