import { useState, useCallback } from 'react'
import type { ProcessingState } from '@/types'

export function useProcessing() {
  const [state, setState] = useState<ProcessingState>({ status: 'idle', progress: 0 })

  const start = useCallback(() => setState({ status: 'processing', progress: 0 }), [])
  const setProgress = useCallback((progress: number) => setState(s => ({ ...s, progress })), [])
  const done = useCallback(() => setState({ status: 'done', progress: 100 }), [])
  const error = useCallback((msg: string) => setState({ status: 'error', progress: 0, error: msg }), [])
  const reset = useCallback(() => setState({ status: 'idle', progress: 0 }), [])

  return { state, start, setProgress, done, error, reset }
}
