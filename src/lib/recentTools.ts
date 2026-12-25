const KEY = 'onego_recent_tools'
const MAX = 8

interface RecentEntry { id: string; ts: number }

function getEntries(): RecentEntry[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    // support old format (plain string array)
    if (typeof raw[0] === 'string') return (raw as string[]).map(id => ({ id, ts: 0 }))
    return raw as RecentEntry[]
  } catch { return [] }
}

export function getRecentToolIds(): string[] {
  return getEntries().map(e => e.id)
}

export function getRecentEntries(): RecentEntry[] {
  return getEntries()
}

export function recordToolVisit(toolId: string): void {
  const current = getEntries().filter(e => e.id !== toolId)
  localStorage.setItem(KEY, JSON.stringify([{ id: toolId, ts: Date.now() }, ...current].slice(0, MAX)))
}

export function clearRecentTools(): void {
  localStorage.removeItem(KEY)
}

export function timeAgo(ts: number): string {
  if (!ts) return ''
  const diff = Date.now() - ts
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d === 1) return 'yesterday'
  return `${d}d ago`
}
