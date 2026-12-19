const KEY = 'onego_recent_tools'
const MAX = 8

export function getRecentToolIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function recordToolVisit(toolId: string): void {
  const current = getRecentToolIds().filter(id => id !== toolId)
  localStorage.setItem(KEY, JSON.stringify([toolId, ...current].slice(0, MAX)))
}

export function clearRecentTools(): void {
  localStorage.removeItem(KEY)
}
