import { useEffect } from 'react'

const STAR_COUNT = 80

interface Star {
  x: number; y: number
  vx: number; vy: number
  r: number; alpha: number
}

export function useStarField() {
  useEffect(() => {
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:0;transition:opacity 0.5s;'
    document.body.appendChild(canvas)
    const ctx = canvas.getContext('2d')!

    let w = 0, h = 0, raf = 0
    const stars: Star[] = []

    const resize = () => {
      w = canvas.width  = window.innerWidth
      h = canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
        r: Math.random() * 1.2 + 0.3,
        alpha: Math.random() * 0.6 + 0.2,
      })
    }

    const isDark = () => document.documentElement.classList.contains('dark')

    const draw = () => {
      canvas.style.opacity = isDark() ? '1' : '0'
      ctx.clearRect(0, 0, w, h)
      if (isDark()) {
        for (const s of stars) {
          s.x += s.vx; s.y += s.vy
          if (s.x < 0) s.x = w; if (s.x > w) s.x = 0
          if (s.y < 0) s.y = h; if (s.y > h) s.y = 0
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255,255,255,${s.alpha})`
          ctx.fill()
        }
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      canvas.remove()
    }
  }, [])
}
