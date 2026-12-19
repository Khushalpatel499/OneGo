import { useState, useCallback } from 'react'
import { getFavoriteIds, toggleFavorite, isFavorite } from '@/lib/favorites'
import { getToolById } from '@/registry/tool-registry'
import type { ToolMeta } from '@/types'

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => getFavoriteIds())

  const toggle = useCallback((toolId: string) => {
    toggleFavorite(toolId)
    setFavoriteIds(getFavoriteIds())
  }, [])

  const favoriteTools = favoriteIds
    .map(id => getToolById(id))
    .filter(Boolean) as ToolMeta[]

  return { favoriteIds, favoriteTools, toggle, isFavorite: (id: string) => isFavorite(id) }
}
