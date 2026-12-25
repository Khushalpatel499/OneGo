import { useState, useEffect, useRef } from 'react'

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'

export function useTextScramble(finalText: string, startDelay = 120) {
  const [display, setDisplay] = useState('')
  const frame = useRef(0)
  const raf = useRef(0)

  useEffect(() => {
    let iteration = 0
    const total = finalText.length * 3 // frames to fully resolve

    cancelAnimationFrame(raf.current)

    const timeout = setTimeout(() => {
      const tick = () => {
        setDisplay(
          finalText
            .split('')
            .map((char, i) => {
              if (char === ' ') return ' '
              if (i < iteration / 3) return finalText[i]
              return CHARS[Math.floor(Math.random() * CHARS.length)]
            })
            .join('')
        )
        iteration++
        if (iteration <= total) raf.current = requestAnimationFrame(tick)
      }
      raf.current = requestAnimationFrame(tick)
    }, startDelay)

    return () => {
      clearTimeout(timeout)
      cancelAnimationFrame(raf.current)
    }
  }, [finalText, startDelay])

  return display || finalText
}
