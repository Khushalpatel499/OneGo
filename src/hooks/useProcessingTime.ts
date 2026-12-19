import { useState, useEffect, useRef } from 'react'

export function useProcessingTime(isProcessing: boolean) {
  const [elapsed, setElapsed] = useState<number | null>(null)
  const startRef = useRef<number | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (isProcessing) {
      startRef.current = Date.now()
      setElapsed(null)
      intervalRef.current = setInterval(() => {
        setElapsed(Date.now() - (startRef.current ?? Date.now()))
      }, 100)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (startRef.current !== null) {
        setElapsed(Date.now() - startRef.current)
        startRef.current = null
      }
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isProcessing])

  function formatTime(ms: number | null): string {
    if (ms === null) return ''
    if (ms < 1000) return `${ms}ms`
    return `${(ms / 1000).toFixed(1)}s`
  }

  return { elapsed, formatted: formatTime(elapsed) }
}
