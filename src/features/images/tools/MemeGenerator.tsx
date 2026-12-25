import { useState, useRef, useEffect, useCallback } from 'react'
import { Download, Upload } from 'lucide-react'

const FONTS = ['Impact', 'Arial Black', 'Comic Sans MS', 'Oswald', 'Anton']

export default function MemeGenerator() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [top, setTop] = useState('TOP TEXT')
  const [bottom, setBottom] = useState('BOTTOM TEXT')
  const [fontSize, setFontSize] = useState(48)
  const [font, setFont] = useState('Impact')
  const [textColor, setTextColor] = useState('#ffffff')
  const [strokeColor, setStrokeColor] = useState('#000000')

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !img) return
    const ctx = canvas.getContext('2d')!
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    ctx.drawImage(img, 0, 0)

    const size = Math.round(fontSize * (img.naturalWidth / 500))
    ctx.font = `900 ${size}px ${font}`
    ctx.textAlign = 'center'
    ctx.lineWidth = size / 8
    ctx.strokeStyle = strokeColor
    ctx.fillStyle = textColor
    ctx.lineJoin = 'round'

    const x = canvas.width / 2
    const pad = size * 0.2

    if (top) {
      ctx.strokeText(top.toUpperCase(), x, size + pad)
      ctx.fillText(top.toUpperCase(), x, size + pad)
    }
    if (bottom) {
      ctx.strokeText(bottom.toUpperCase(), x, canvas.height - pad)
      ctx.fillText(bottom.toUpperCase(), x, canvas.height - pad)
    }
  }, [img, top, bottom, fontSize, font, textColor, strokeColor])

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
    a.href = canvas.toDataURL('image/jpeg', 0.92)
    a.download = 'meme.jpg'
    a.click()
  }

  return (
    <div className="max-w-xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      {!img ? (
        <label className="flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dashed cursor-pointer hover:bg-accent transition-colors">
          <Upload className="h-8 w-8 text-muted-foreground mb-2" />
          <span className="text-sm text-muted-foreground">Click to upload an image</span>
          <input type="file" accept="image/*" className="hidden" onChange={onFile} />
        </label>
      ) : (
        <div className="relative rounded-xl overflow-hidden border bg-black">
          <canvas ref={canvasRef} className="w-full h-auto max-h-[400px] object-contain" />
          <label className="absolute top-2 right-2 cursor-pointer bg-black/60 hover:bg-black/80 text-white text-xs px-2 py-1 rounded-lg transition-colors">
            Change image
            <input type="file" accept="image/*" className="hidden" onChange={onFile} />
          </label>
        </div>
      )}

      {!img && <canvas ref={canvasRef} className="hidden" />}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Top Text</label>
          <input value={top} onChange={e => setTop(e.target.value)} placeholder="TOP TEXT"
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Bottom Text</label>
          <input value={bottom} onChange={e => setBottom(e.target.value)} placeholder="BOTTOM TEXT"
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Font</label>
          <select value={font} onChange={e => setFont(e.target.value)}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring">
            {FONTS.map(f => <option key={f}>{f}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Font Size ({fontSize}px)</label>
          <input type="range" min="20" max="120" value={fontSize} onChange={e => setFontSize(+e.target.value)}
            className="w-full mt-2" />
        </div>
      </div>

      <div className="flex gap-4 items-center">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground text-xs">Text</span>
          <input type="color" value={textColor} onChange={e => setTextColor(e.target.value)}
            className="w-8 h-8 rounded cursor-pointer border" />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground text-xs">Outline</span>
          <input type="color" value={strokeColor} onChange={e => setStrokeColor(e.target.value)}
            className="w-8 h-8 rounded cursor-pointer border" />
        </label>
        <button onClick={download} disabled={!img}
          className="ml-auto flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-40 transition-opacity">
          <Download className="h-4 w-4" /> Download
        </button>
      </div>
    </div>
  )
}
