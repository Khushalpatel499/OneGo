import { useEffect, useRef } from 'react'

export function useKeyboardShortcut(key: string, meta: boolean, callback: () => void) {
  const callbackRef = useRef(callback)
  useEffect(() => { callbackRef.current = callback })

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      // Ignore when focus is inside an input, textarea or contenteditable
      const tag = (e.target as HTMLElement)?.tagName
      if (!meta && (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable)) return
      if (meta && !(e.metaKey || e.ctrlKey)) return
      if (e.key === key) {
        e.preventDefault()
        callbackRef.current()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [key, meta])
}
