import { useEffect, useState } from 'react'

const KEY = 'tool-usage'
const STREAK_KEY = 'onego_streak'
const MILESTONE_KEY = 'onego_milestones'
const MILESTONES = [10, 25, 50, 100, 250, 500]

function getAll(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} }
}

function getReachedMilestones(): number[] {
  try { return JSON.parse(localStorage.getItem(MILESTONE_KEY) ?? '[]') } catch { return [] }
}

export function recordToolUsage(toolId: string) {
  const all = getAll()
  all[toolId] = (all[toolId] ?? 0) + 1
  localStorage.setItem(KEY, JSON.stringify(all))
  _updateStreak()
}

/** Returns a milestone message if one was just crossed, otherwise null */
export function checkMilestone(): string | null {
  const total = getTotalUsage()
  const reached = getReachedMilestones()
  const next = MILESTONES.find(m => total >= m && !reached.includes(m))
  if (!next) return null
  localStorage.setItem(MILESTONE_KEY, JSON.stringify([...reached, next]))
  const labels: Record<number, string> = {
    10: "You're getting started! 🚀",
    25: "You're on a roll! ⚡",
    50: "Power user unlocked! 💪",
    100: "Century club! 🎯",
    250: "Tool master! 🏆",
    500: "Legendary! 🌟",
  }
  return `🎉 ${next} tool uses — ${labels[next]}`
}

function _updateStreak() {
  const today = new Date().toDateString()
  try {
    const raw = JSON.parse(localStorage.getItem(STREAK_KEY) ?? '{}')
    if (raw.last === today) return
    const yesterday = new Date(Date.now() - 86400000).toDateString()
    const streak = raw.last === yesterday ? (raw.count ?? 0) + 1 : 1
    localStorage.setItem(STREAK_KEY, JSON.stringify({ last: today, count: streak }))
  } catch {
    localStorage.setItem(STREAK_KEY, JSON.stringify({ last: today, count: 1 }))
  }
}

export function getStreak(): number {
  try {
    const raw = JSON.parse(localStorage.getItem(STREAK_KEY) ?? '{}')
    const today = new Date().toDateString()
    const yesterday = new Date(Date.now() - 86400000).toDateString()
    if (raw.last === today || raw.last === yesterday) return raw.count ?? 0
    return 0
  } catch { return 0 }
}

export function useToolUsage(toolId: string) {
  const [count, setCount] = useState(0)
  useEffect(() => { setCount(getAll()[toolId] ?? 0) }, [toolId])
  return count
}

export function getTotalUsage(): number {
  return Object.values(getAll()).reduce((a, b) => a + b, 0)
}
