import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

export function PageTransition() {
  const location = useLocation()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.classList.remove('page-wipe-play')
    void el.offsetWidth // reflow
    el.classList.add('page-wipe-play')
  }, [location.pathname])

  return (
    <div
      ref={ref}
      className="page-wipe pointer-events-none fixed inset-0 z-[9997]"
    />
  )
}
