const KEY = 'onego_favorites'

export function getFavoriteIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function isFavorite(toolId: string): boolean {
  return getFavoriteIds().includes(toolId)
}

export function toggleFavorite(toolId: string): boolean {
  const current = getFavoriteIds()
  const next = current.includes(toolId)
    ? current.filter(id => id !== toolId)
    : [toolId, ...current]
  localStorage.setItem(KEY, JSON.stringify(next))
  return !current.includes(toolId)
}

export function clearFavorites(): void {
  localStorage.removeItem(KEY)
}
