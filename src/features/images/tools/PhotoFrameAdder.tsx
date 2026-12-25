import { useState, useRef, useEffect, useCallback } from 'react'
import { Download, Upload } from 'lucide-react'
import { cn } from '@/lib/utils'

const FRAMES = [
  { id: 'white', label: 'White Border', color: '#ffffff' },
  { id: 'black', label: 'Black Border', color: '#000000' },
  { id: 'polaroid', label: 'Polaroid', color: '#f5f5f0' },
  { id: 'gold', label: 'Gold', color: '#d4af37' },
  { id: 'wood', label: 'Wood', color: '#8B5E3C' },
  { id: 'pink', label: 'Pink', color: '#f9a8d4' },
]

export default function PhotoFrameAdder() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [frame, setFrame] = useState('white')
  const [size, setSize] = useState(40)
  const [customColor, setCustomColor] = useState('#ffffff')
  const [shadow, setShadow] = useState(true)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !img) return
    const ctx = canvas.getContext('2d')!
    const f = FRAMES.find(x => x.id === frame)
    const color = frame === 'custom' ? customColor : (f?.color ?? '#ffffff')
    const isPolaroid = frame === 'polaroid'
    const bottom = isPolaroid ? size * 3 : size

    canvas.width = img.naturalWidth + size * 2
    canvas.height = img.naturalHeight + size + bottom

    if (shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.25)'
      ctx.shadowBlur = 20
      ctx.shadowOffsetY = 6
    }
    ctx.fillStyle = color
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.shadowColor = 'transparent'
    ctx.drawImage(img, size, size)
  }, [img, frame, size, customColor, shadow])

  useEffect(() => { draw() }, [draw])

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => setImg(image)
    image.src = url
  }

  const download = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = 'framed-photo.png'
    a.click()
  }

  return (
    <div className="max-w-xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      {!img ? (
        <label className="flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dashed cursor-pointer hover:bg-accent transition-colors">
          <Upload className="h-8 w-8 text-muted-foreground mb-2" />
          <span className="text-sm text-muted-foreground">Click to upload a photo</span>
          <input type="file" accept="image/*" className="hidden" onChange={onFile} />
        </label>
      ) : (
        <div className="rounded-xl overflow-hidden border bg-muted flex items-center justify-center p-2">
          <canvas ref={canvasRef} className="max-w-full max-h-[380px] object-contain rounded" />
        </div>
      )}
      {!img && <canvas ref={canvasRef} className="hidden" />}

      <div className="space-y-2">
        <label className="text-sm font-medium">Frame Style</label>
        <div className="flex flex-wrap gap-2">
          {FRAMES.map(f => (
            <button key={f.id} onClick={() => setFrame(f.id)}
              className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors',
                frame === f.id ? 'border-primary bg-primary/10 text-primary' : 'bg-card hover:bg-accent')}>
              <span className="w-3 h-3 rounded-full border border-border inline-block" style={{ background: f.color }} />
              {f.label}
            </button>
          ))}
          <button onClick={() => setFrame('custom')}
            className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors',
              frame === 'custom' ? 'border-primary bg-primary/10 text-primary' : 'bg-card hover:bg-accent')}>
            <input type="color" value={customColor} onChange={e => setCustomColor(e.target.value)}
              className="w-3 h-3 rounded-full cursor-pointer border-0 p-0 bg-transparent"
              onClick={e => e.stopPropagation()} />
            Custom
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 items-center">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Border Size ({size}px)</label>
          <input type="range" min="10" max="120" value={size} onChange={e => setSize(+e.target.value)} className="w-full" />
        </div>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={shadow} onChange={e => setShadow(e.target.checked)} className="rounded" />
          Drop shadow
        </label>
      </div>

      <div className="flex gap-2">
        <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border bg-card hover:bg-accent text-sm font-medium cursor-pointer transition-colors">
          <Upload className="h-4 w-4" /> Change Photo
          <input type="file" accept="image/*" className="hidden" onChange={onFile} />
        </label>
        <button onClick={download} disabled={!img}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-40 transition-opacity">
          <Download className="h-4 w-4" /> Download PNG
        </button>
      </div>
    </div>
  )
}
