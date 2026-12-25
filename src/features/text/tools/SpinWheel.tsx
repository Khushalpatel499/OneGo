import { useState, useRef, useEffect } from 'react'

const COLORS = [
  '#6366f1','#ec4899','#f59e0b','#10b981','#3b82f6',
  '#ef4444','#8b5cf6','#14b8a6','#f97316','#06b6d4',
]

const DEFAULT_ITEMS = ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5', 'Option 6']

export default function SpinWheel() {
  const [items, setItems] = useState(DEFAULT_ITEMS)
  const [input, setInput] = useState(DEFAULT_ITEMS.join('\n'))
  const [spinning, setSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [winner, setWinner] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rotRef = useRef(0)

  const validItems = items.filter(i => i.trim())

  useEffect(() => { drawWheel(rotRef.current) }, [validItems])

  function drawWheel(rot: number) {
    const canvas = canvasRef.current
    if (!canvas || validItems.length === 0) return
    const ctx = canvas.getContext('2d')!
    const cx = canvas.width / 2, cy = canvas.height / 2, r = cx - 4
    const arc = (2 * Math.PI) / validItems.length
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    validItems.forEach((item, i) => {
      const start = rot + i * arc
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, start, start + arc)
      ctx.closePath()
      ctx.fillStyle = COLORS[i % COLORS.length]
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(start + arc / 2)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#fff'
      ctx.font = `bold ${Math.min(14, 120 / validItems.length)}px sans-serif`
      const label = item.length > 14 ? item.slice(0, 13) + '…' : item
      ctx.fillText(label, r - 8, 5)
      ctx.restore()
    })

    // center circle
    ctx.beginPath()
    ctx.arc(cx, cy, 18, 0, 2 * Math.PI)
    ctx.fillStyle = '#fff'
    ctx.fill()
  }

  function spin() {
    if (spinning || validItems.length < 2) return
    setWinner(null)
    setSpinning(true)
    const extraSpins = 5 + Math.random() * 5
    const targetRot = rotRef.current + extraSpins * 2 * Math.PI + Math.random() * 2 * Math.PI
    const duration = 4000
    const start = performance.now()
    const startRot = rotRef.current

    function animate(now: number) {
      const elapsed = now - start
      const t = Math.min(elapsed / duration, 1)
      const ease = 1 - Math.pow(1 - t, 4)
      const cur = startRot + (targetRot - startRot) * ease
      rotRef.current = cur
      drawWheel(cur)
      if (t < 1) {
        requestAnimationFrame(animate)
      } else {
        setSpinning(false)
        setRotation(cur)
        // pointer is at top (−π/2), find which segment it lands on
        const arc = (2 * Math.PI) / validItems.length
        const norm = (((-cur - Math.PI / 2) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
        const idx = Math.floor(norm / arc) % validItems.length
        setWinner(validItems[idx])
      }
    }
    requestAnimationFrame(animate)
  }

  function handleInput(val: string) {
    setInput(val)
    setItems(val.split('\n').filter(l => l.trim()))
    setWinner(null)
  }

  return (
    <div className="max-w-lg mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          {/* pointer */}
          <div className="absolute top-1/2 -right-3 -translate-y-1/2 z-10 w-0 h-0"
            style={{ borderTop: '10px solid transparent', borderBottom: '10px solid transparent', borderRight: '20px solid hsl(var(--primary))' }} />
          <canvas ref={canvasRef} width={280} height={280} className="rounded-full shadow-lg" />
        </div>

        <button onClick={spin} disabled={spinning || validItems.length < 2}
          className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-lg disabled:opacity-50 transition-transform active:scale-95 shadow-lg">
          {spinning ? 'Spinning…' : 'SPIN'}
        </button>

        {winner && (
          <div className="text-center animate-fade-in">
            <p className="text-xs text-muted-foreground uppercase tracking-widest">Winner</p>
            <p className="text-2xl font-bold text-primary mt-1">🎉 {winner}</p>
          </div>
        )}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Options (one per line, min 2)</label>
        <textarea rows={6} value={input} onChange={e => handleInput(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border bg-card text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-ring" />
        <p className="text-xs text-muted-foreground">{validItems.length} options loaded</p>
      </div>
    </div>
  )
}
