import { useCallback, useRef } from 'react'

export function useRipple<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null)

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const el = ref.current
    if (!el) return
    const { left, top, width, height } = el.getBoundingClientRect()
    const size = Math.max(width, height) * 2
    const x = e.clientX - left - size / 2
    const y = e.clientY - top - size / 2

    const ripple = document.createElement('span')
    ripple.className = 'ripple-wave'
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;`
    el.appendChild(ripple)
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true })
  }, [])

  return { ref, onPointerDown }
}
