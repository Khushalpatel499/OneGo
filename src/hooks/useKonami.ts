import { useEffect } from 'react'

const SEQUENCE = [
  'ArrowUp','ArrowUp','ArrowDown','ArrowDown',
  'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight',
  'b','a',
]

export function useKonami(onActivate: () => void) {
  useEffect(() => {
    let idx = 0
    const onKey = (e: KeyboardEvent) => {
      if (e.key === SEQUENCE[idx]) {
        idx++
        if (idx === SEQUENCE.length) { idx = 0; onActivate() }
      } else {
        idx = e.key === SEQUENCE[0] ? 1 : 0
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onActivate])
}
