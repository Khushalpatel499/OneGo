import { useEffect } from 'react'

const TRAIL_LENGTH = 12
const DOT_RADIUS = 3

export function useCursorTrail() {
  useEffect(() => {
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;'
    document.body.appendChild(canvas)

    const ctx = canvas.getContext('2d')!
    const trail: { x: number; y: number }[] = []
    let raf = 0

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const onMove = (e: MouseEvent) => {
      trail.push({ x: e.clientX, y: e.clientY })
      if (trail.length > TRAIL_LENGTH) trail.shift()
    }
    window.addEventListener('mousemove', onMove)

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      trail.forEach((pt, i) => {
        const alpha = ((i + 1) / TRAIL_LENGTH) * 0.45
        const r = DOT_RADIUS * ((i + 1) / TRAIL_LENGTH)
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(252,87%,67%,${alpha})`
        ctx.fill()
      })
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('resize', resize)
      canvas.remove()
    }
  }, [])
}
