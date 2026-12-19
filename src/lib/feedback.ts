const KEY = 'onego_feedback'

type FeedbackValue = 'up' | 'down'
type FeedbackStore = Record<string, FeedbackValue>

function getStore(): FeedbackStore {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} }
}

export function getToolFeedback(toolId: string): FeedbackValue | null {
  return getStore()[toolId] ?? null
}

export function setToolFeedback(toolId: string, value: FeedbackValue): void {
  const store = getStore()
  store[toolId] = value
  localStorage.setItem(KEY, JSON.stringify(store))
}

export function clearToolFeedback(toolId: string): void {
  const store = getStore()
  delete store[toolId]
  localStorage.setItem(KEY, JSON.stringify(store))
}
