import { useRef, useState } from 'react'

type BorderStyle = 'solid' | 'gradient' | 'double' | 'shadow'

export default function ImageBorderAdder() {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [preview, setPreview] = useState('')
  const [style, setStyle] = useState<BorderStyle>('solid')
  const [size, setSize] = useState(20)
  const [color1, setColor1] = useState('#ffffff')
  const [color2, setColor2] = useState('#ff6b6b')
  const [done, setDone] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  function loadImage(file: File) {
    const url = URL.createObjectURL(file)
    setPreview(url)
    const image = new Image()
    image.onload = () => { setImg(image); setDone(false) }
    image.src = url
  }

  function apply() {
    if (!img || !canvasRef.current) return
    const canvas = canvasRef.current
    const s = size
    canvas.width = img.width + s * 2
    canvas.height = img.height + s * 2
    const ctx = canvas.getContext('2d')!

    if (style === 'solid') {
      ctx.fillStyle = color1
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    } else if (style === 'gradient') {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
      grad.addColorStop(0, color1)
      grad.addColorStop(1, color2)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    } else if (style === 'double') {
      ctx.fillStyle = color1
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = color2
      const inner = Math.max(4, s * 0.3)
      ctx.fillRect(inner, inner, canvas.width - inner * 2, canvas.height - inner * 2)
      ctx.clearRect(s, s, img.width, img.height)
      ctx.fillStyle = color1
      ctx.fillRect(s, s, img.width, img.height)
    } else if (style === 'shadow') {
      ctx.fillStyle = '#f0f0f0'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.shadowColor = 'rgba(0,0,0,0.35)'
      ctx.shadowBlur = s
      ctx.shadowOffsetX = s * 0.3
      ctx.shadowOffsetY = s * 0.3
      ctx.fillStyle = '#fff'
      ctx.fillRect(s, s, img.width, img.height)
      ctx.shadowColor = 'transparent'
    }

    ctx.drawImage(img, s, s)
    setDone(true)
  }

  function download() {
    canvasRef.current?.toBlob(blob => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'bordered.png'
      a.click()
    })
  }

  const STYLES: { key: BorderStyle; label: string }[] = [
    { key: 'solid', label: 'Solid' },
    { key: 'gradient', label: 'Gradient' },
    { key: 'double', label: 'Double' },
    { key: 'shadow', label: 'Shadow' },
  ]

  return (
    <div className="p-6 max-w-3xl mx-auto pb-20 md:pb-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Image Border Adder</h1>
        <p className="text-muted-foreground text-sm mt-1">Add solid, gradient, double or shadow borders to any image.</p>
      </div>

      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-10 cursor-pointer hover:border-primary transition-colors">
        <span className="text-muted-foreground text-sm">Click or drag an image here</span>
        <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && loadImage(e.target.files[0])} />
      </label>

      {preview && (
        <div className="rounded-xl overflow-hidden border border-border max-h-48 flex items-center justify-center bg-muted">
          <img src={preview} alt="source" className="max-h-48 object-contain" />
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {STYLES.map(s => (
          <button key={s.key} onClick={() => { setStyle(s.key); setDone(false) }}
            className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${style === s.key ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted'}`}>
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="text-sm font-medium">Border Size: {size}px</label>
          <input type="range" min={4} max={100} value={size} onChange={e => { setSize(+e.target.value); setDone(false) }} className="w-full mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">{style === 'gradient' || style === 'double' ? 'Color 1' : 'Color'}</label>
          <input type="color" value={color1} onChange={e => { setColor1(e.target.value); setDone(false) }} className="w-full mt-1 h-10 rounded-lg border border-border cursor-pointer" />
        </div>
        {(style === 'gradient' || style === 'double') && (
          <div>
            <label className="text-sm font-medium">Color 2</label>
            <input type="color" value={color2} onChange={e => { setColor2(e.target.value); setDone(false) }} className="w-full mt-1 h-10 rounded-lg border border-border cursor-pointer" />
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <button onClick={apply} disabled={!img}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
          Apply Border
        </button>
        <button onClick={download} disabled={!done}
          className="px-4 py-2 rounded-lg border border-border text-sm font-medium disabled:opacity-50">
          Download PNG
        </button>
      </div>

      <canvas ref={canvasRef} className={`w-full h-auto rounded-xl border border-border ${done ? '' : 'hidden'}`} />
    </div>
  )
}
