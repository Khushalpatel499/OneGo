import { useState, useRef, useEffect } from 'react'
import { Download } from 'lucide-react'

type ChartType = 'bar' | 'line' | 'pie'

const COLORS = ['#6366f1','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#8b5cf6','#14b8a6']

const SAMPLE = `Month,Sales
Jan,120
Feb,95
Mar,140
Apr,180
May,160
Jun,210`

interface DataPoint { label: string; value: number }

function parseData(raw: string): DataPoint[] {
  return raw.trim().split('\n').slice(1)
    .map(line => {
      const [label, val] = line.split(',')
      return { label: (label || '').trim(), value: parseFloat(val) || 0 }
    })
    .filter(d => d.label)
}

export default function ChartGenerator() {
  const [raw, setRaw] = useState(SAMPLE)
  const [type, setType] = useState<ChartType>('bar')
  const [title, setTitle] = useState('My Chart')
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const data = parseData(raw)

  useEffect(() => { draw() }, [data, type, title])

  function draw() {
    const canvas = canvasRef.current
    if (!canvas || data.length === 0) return
    const ctx = canvas.getContext('2d')!
    const W = canvas.width, H = canvas.height
    ctx.clearRect(0, 0, W, H)

    // background
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--background') || '#fff'
    ctx.fillRect(0, 0, W, H)

    // title
    ctx.fillStyle = '#374151'
    ctx.font = 'bold 16px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(title, W / 2, 28)

    if (type === 'bar') drawBar(ctx, W, H, data)
    else if (type === 'line') drawLine(ctx, W, H, data)
    else drawPie(ctx, W, H, data)
  }

  function drawBar(ctx: CanvasRenderingContext2D, W: number, H: number, data: DataPoint[]) {
    const pad = { top: 50, bottom: 50, left: 40, right: 20 }
    const chartW = W - pad.left - pad.right
    const chartH = H - pad.top - pad.bottom
    const max = Math.max(...data.map(d => d.value)) * 1.1 || 1
    const barW = chartW / data.length * 0.6
    const gap = chartW / data.length

    // y-axis
    ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 1
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + chartH - (i / 4) * chartH
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(W - pad.right, y); ctx.stroke()
      ctx.fillStyle = '#9ca3af'; ctx.font = '11px sans-serif'; ctx.textAlign = 'right'
      ctx.fillText(String(Math.round(max * i / 4)), pad.left - 4, y + 4)
    }

    data.forEach((d, i) => {
      const x = pad.left + i * gap + gap / 2 - barW / 2
      const barH = (d.value / max) * chartH
      const y = pad.top + chartH - barH
      ctx.fillStyle = COLORS[i % COLORS.length]
      ctx.beginPath()
      ctx.roundRect(x, y, barW, barH, 4)
      ctx.fill()
      ctx.fillStyle = '#6b7280'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center'
      ctx.fillText(d.label, x + barW / 2, H - pad.bottom + 16)
    })
  }

  function drawLine(ctx: CanvasRenderingContext2D, W: number, H: number, data: DataPoint[]) {
    const pad = { top: 50, bottom: 50, left: 40, right: 20 }
    const chartW = W - pad.left - pad.right
    const chartH = H - pad.top - pad.bottom
    const max = Math.max(...data.map(d => d.value)) * 1.1 || 1
    const step = chartW / (data.length - 1 || 1)

    ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 1
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + chartH - (i / 4) * chartH
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(W - pad.right, y); ctx.stroke()
      ctx.fillStyle = '#9ca3af'; ctx.font = '11px sans-serif'; ctx.textAlign = 'right'
      ctx.fillText(String(Math.round(max * i / 4)), pad.left - 4, y + 4)
    }

    const pts = data.map((d, i) => ({ x: pad.left + i * step, y: pad.top + chartH - (d.value / max) * chartH }))

    // fill
    ctx.beginPath()
    ctx.moveTo(pts[0].x, pad.top + chartH)
    pts.forEach(p => ctx.lineTo(p.x, p.y))
    ctx.lineTo(pts[pts.length - 1].x, pad.top + chartH)
    ctx.closePath()
    ctx.fillStyle = COLORS[0] + '22'
    ctx.fill()

    // line
    ctx.beginPath()
    pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))
    ctx.strokeStyle = COLORS[0]; ctx.lineWidth = 2.5; ctx.stroke()

    // dots + labels
    pts.forEach((p, i) => {
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 2 * Math.PI)
      ctx.fillStyle = COLORS[0]; ctx.fill()
      ctx.fillStyle = '#6b7280'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center'
      ctx.fillText(data[i].label, p.x, H - pad.bottom + 16)
    })
  }

  function drawPie(ctx: CanvasRenderingContext2D, W: number, H: number, data: DataPoint[]) {
    const cx = W / 2, cy = H / 2 + 10, r = Math.min(W, H) / 2 - 60
    const total = data.reduce((s, d) => s + d.value, 0) || 1
    let start = -Math.PI / 2

    data.forEach((d, i) => {
      const arc = (d.value / total) * 2 * Math.PI
      ctx.beginPath(); ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, start, start + arc)
      ctx.closePath()
      ctx.fillStyle = COLORS[i % COLORS.length]; ctx.fill()
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke()

      // label
      const mid = start + arc / 2
      const lx = cx + (r * 0.65) * Math.cos(mid)
      const ly = cy + (r * 0.65) * Math.sin(mid)
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'
      ctx.fillText(`${Math.round(d.value / total * 100)}%`, lx, ly + 4)
      start += arc
    })

    // legend
    const legendY = H - 40
    const itemW = W / Math.min(data.length, 5)
    data.slice(0, 5).forEach((d, i) => {
      const lx = (i + 0.5) * itemW
      ctx.fillStyle = COLORS[i % COLORS.length]
      ctx.fillRect(lx - 20, legendY, 12, 12)
      ctx.fillStyle = '#6b7280'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left'
      ctx.fillText(d.label, lx - 5, legendY + 10)
    })
  }

  function download() {
    const canvas = canvasRef.current
    if (!canvas) return
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = `${title.replace(/\s+/g, '-')}.png`
    a.click()
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">Chart Title</label>
          <input value={title} onChange={e => setTitle(e.target.value)}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Chart Type</label>
          <div className="flex gap-2">
            {(['bar','line','pie'] as ChartType[]).map(t => (
              <button key={t} onClick={() => setType(t)}
                className={`flex-1 py-2 rounded-lg border text-sm font-medium capitalize transition-colors ${type === t ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Data (CSV: Label,Value — first row is header)</label>
        <textarea rows={7} value={raw} onChange={e => setRaw(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border bg-card text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <canvas ref={canvasRef} width={560} height={320} className="w-full" />
      </div>

      <button onClick={download}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
        <Download size={14} /> Download PNG
      </button>
    </div>
  )
}
