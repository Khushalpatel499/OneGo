import { useEffect, useRef } from 'react'

const PARTICLE_COUNT = 38
const MAX_DIST = 120
const SPEED = 0.28

interface Particle {
  x: number; y: number
  vx: number; vy: number
}

export function useParticleConstellation<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const container = ref.current
    if (!container) return

    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:0;'
    container.appendChild(canvas)
    const ctx = canvas.getContext('2d')!

    let w = 0, h = 0
    const particles: Particle[] = []
    let raf = 0

    const resize = () => {
      w = canvas.width  = container.offsetWidth
      h = canvas.height = container.offsetHeight
    }
    resize()

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * SPEED,
        vy: (Math.random() - 0.5) * SPEED,
      })
    }

    const isDark = () => document.documentElement.classList.contains('dark')

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      const dark = isDark()
      const dotColor  = dark ? 'rgba(139,92,246,0.55)' : 'rgba(109,40,217,0.35)'
      const lineColor = dark ? 'rgba(139,92,246,'       : 'rgba(109,40,217,'

      for (const p of particles) {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0

        ctx.beginPath()
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2)
        ctx.fillStyle = dotColor
        ctx.fill()
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < MAX_DIST) {
            const alpha = (1 - dist / MAX_DIST) * 0.25
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `${lineColor}${alpha})`
            ctx.lineWidth = 0.8
            ctx.stroke()
          }
        }
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    const ro = new ResizeObserver(resize)
    ro.observe(container)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.remove()
    }
  }, [])

  return ref
}
