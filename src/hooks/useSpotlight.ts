import { useCallback, useRef } from 'react'

/**
 * useSpotlight — tracks mouse position on an element and returns
 * a ref + onMouseMove handler. The element gets --x / --y CSS vars
 * (percentage) so a CSS radial-gradient spotlight can follow the cursor.
 * Loosely coupled: just attach ref + handler to any element.
 */
export function useSpotlight<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  const onMouseMove = useCallback((e: React.MouseEvent<T>) => {
    const el = ref.current
    if (!el) return
    const { left, top, width, height } = el.getBoundingClientRect()
    const x = ((e.clientX - left) / width) * 100
    const y = ((e.clientY - top) / height) * 100
    el.style.setProperty('--spotlight-x', `${x}%`)
    el.style.setProperty('--spotlight-y', `${y}%`)
  }, [])

  const onMouseLeave = useCallback(() => {
    ref.current?.style.setProperty('--spotlight-x', '50%')
    ref.current?.style.setProperty('--spotlight-y', '50%')
  }, [])

  return { ref, onMouseMove, onMouseLeave }
}
