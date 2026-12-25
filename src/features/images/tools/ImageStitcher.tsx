import { useRef, useState } from 'react'

type Layout = 'horizontal' | 'vertical' | '2x2'

interface Slot { file: File; url: string; img: HTMLImageElement }

export default function ImageStitcher() {
  const [slots, setSlots] = useState<(Slot | null)[]>([null, null, null, null])
  const [layout, setLayout] = useState<Layout>('horizontal')
  const [gap, setGap] = useState(0)
  const [bg, setBg] = useState('#ffffff')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [rendered, setRendered] = useState(false)

  const slotCount = layout === '2x2' ? 4 : 2

  function loadSlot(index: number, file: File) {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      setSlots(prev => {
        const next = [...prev]
        next[index] = { file, url, img }
        return next
      })
      setRendered(false)
    }
    img.src = url
  }

  function stitch() {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const active = slots.slice(0, slotCount).filter(Boolean) as Slot[]
    if (active.length < 2) return

    if (layout === 'horizontal') {
      const h = Math.max(...active.map(s => s.img.height))
      const totalW = active.reduce((s, sl) => s + sl.img.width, 0) + gap * (active.length - 1)
      canvas.width = totalW
      canvas.height = h
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, totalW, h)
      let x = 0
      for (const sl of active) {
        ctx.drawImage(sl.img, x, 0)
        x += sl.img.width + gap
      }
    } else if (layout === 'vertical') {
      const w = Math.max(...active.map(s => s.img.width))
      const totalH = active.reduce((s, sl) => s + sl.img.height, 0) + gap * (active.length - 1)
      canvas.width = w
      canvas.height = totalH
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, totalH)
      let y = 0
      for (const sl of active) {
        ctx.drawImage(sl.img, 0, y)
        y += sl.img.height + gap
      }
    } else {
      const active4 = slots.slice(0, 4).map(s => s ?? active[0])
      const cellW = Math.max(...active4.map(s => s.img.width))
      const cellH = Math.max(...active4.map(s => s.img.height))
      canvas.width = cellW * 2 + gap
      canvas.height = cellH * 2 + gap
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      const positions = [[0, 0], [cellW + gap, 0], [0, cellH + gap], [cellW + gap, cellH + gap]]
      active4.forEach((sl, i) => ctx.drawImage(sl.img, positions[i][0], positions[i][1]))
    }

    setRendered(true)
  }

  function download() {
    canvasRef.current?.toBlob(blob => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'stitched.png'
      a.click()
    })
  }

  return (
    <div className="p-6 max-w-4xl mx-auto pb-20 md:pb-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Image Stitcher</h1>
        <p className="text-muted-foreground text-sm mt-1">Combine 2–4 images side-by-side, stacked or in a 2×2 grid.</p>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        {(['horizontal', 'vertical', '2x2'] as Layout[]).map(l => (
          <button key={l} onClick={() => { setLayout(l); setRendered(false) }}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${layout === l ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted'}`}>
            {l === 'horizontal' ? '⬛⬛ Side by Side' : l === 'vertical' ? '⬛\n⬛ Stacked' : '⬛⬛\n⬛⬛ 2×2 Grid'}
          </button>
        ))}
        <div className="flex items-center gap-2 ml-auto">
          <label className="text-sm">Gap: {gap}px</label>
          <input type="range" min={0} max={40} value={gap} onChange={e => { setGap(+e.target.value); setRendered(false) }} className="w-24" />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm">BG</label>
          <input type="color" value={bg} onChange={e => { setBg(e.target.value); setRendered(false) }} className="h-8 w-12 rounded border border-border cursor-pointer" />
        </div>
      </div>

      <div className={`grid gap-4 ${slotCount === 4 ? 'grid-cols-2' : 'grid-cols-2'}`}>
        {Array.from({ length: slotCount }).map((_, i) => (
          <label key={i} className="relative flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary transition-colors overflow-hidden min-h-32">
            {slots[i] ? (
              <img src={slots[i]!.url} alt={`slot ${i}`} className="w-full h-full object-contain max-h-48" />
            ) : (
              <span className="text-muted-foreground text-sm">Image {i + 1}</span>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && loadSlot(i, e.target.files[0])} />
          </label>
        ))}
      </div>

      <div className="flex gap-3">
        <button onClick={stitch}
          disabled={slots.slice(0, slotCount).filter(Boolean).length < 2}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
          Stitch Images
        </button>
        <button onClick={download} disabled={!rendered} className="px-4 py-2 rounded-lg border border-border text-sm font-medium disabled:opacity-50">
          Download PNG
        </button>
      </div>

      <canvas ref={canvasRef} className={`w-full h-auto rounded-xl border border-border ${rendered ? '' : 'hidden'}`} />
    </div>
  )
}
