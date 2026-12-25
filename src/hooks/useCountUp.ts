import { useState, useEffect, useRef } from 'react'

export function useCountUp(target: number, duration = 1200, startOnMount = true) {
  const [count, setCount] = useState(0)
  const rafRef = useRef<number | null>(null)
  const startedRef = useRef(false)

  function start() {
    if (startedRef.current) return
    startedRef.current = true
    const startTime = performance.now()
    const startVal = 0

    function tick(now: number) {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease out expo
      const eased = 1 - Math.pow(1 - progress, 4)
      setCount(Math.round(startVal + (target - startVal) * eased))
      if (progress < 1) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    if (startOnMount) start()
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [target])

  return { count, start }
}
