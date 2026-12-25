import { useRef, useState } from 'react'

export default function ImageRoundedCorners() {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [preview, setPreview] = useState('')
  const [radius, setRadius] = useState(40)
  const [shadow, setShadow] = useState(false)
  const [shadowBlur, setShadowBlur] = useState(20)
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
    const pad = shadow ? shadowBlur * 2 : 0
    const canvas = canvasRef.current
    canvas.width = img.width + pad * 2
    canvas.height = img.height + pad * 2
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const r = Math.min(radius, img.width / 2, img.height / 2)
    const x = pad, y = pad, w = img.width, h = img.height

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + w - r, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + r)
    ctx.lineTo(x + w, y + h - r)
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    ctx.lineTo(x + r, y + h)
    ctx.quadraticCurveTo(x, y + h, x, y + h - r)
    ctx.lineTo(x, y + r)
    ctx.quadraticCurveTo(x, y, x + r, y)
    ctx.closePath()

    if (shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.4)'
      ctx.shadowBlur = shadowBlur
    }
    ctx.clip()
    ctx.drawImage(img, x, y, w, h)
    ctx.restore()
    setDone(true)
  }

  function download() {
    canvasRef.current?.toBlob(blob => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'rounded.png'
      a.click()
    })
  }

  const checkerBg = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Crect width='8' height='8' fill='%23ccc'/%3E%3Crect x='8' y='8' width='8' height='8' fill='%23ccc'/%3E%3C/svg%3E\")"

  return (
    <div className="p-6 max-w-3xl mx-auto pb-20 md:pb-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Rounded Corners</h1>
        <p className="text-muted-foreground text-sm mt-1">Apply rounded corners to any image. Exports as transparent PNG.</p>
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

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium">Corner Radius: {radius}px</label>
          <input type="range" min={0} max={500} value={radius} onChange={e => { setRadius(+e.target.value); setDone(false) }} className="w-full mt-1" />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Square</span><span>Pill / Circle</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={shadow} onChange={e => { setShadow(e.target.checked); setDone(false) }} />
            <span className="text-sm font-medium">Drop Shadow</span>
          </label>
          {shadow && (
            <div className="flex items-center gap-2">
              <label className="text-sm">Blur: {shadowBlur}px</label>
              <input type="range" min={4} max={60} value={shadowBlur} onChange={e => { setShadowBlur(+e.target.value); setDone(false) }} className="w-28" />
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={apply} disabled={!img}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
          Apply
        </button>
        <button onClick={download} disabled={!done}
          className="px-4 py-2 rounded-lg border border-border text-sm font-medium disabled:opacity-50">
          Download PNG
        </button>
      </div>

      {done ? (
        <div className="rounded-xl overflow-hidden border border-border" style={{ backgroundImage: checkerBg }}>
          <canvas ref={canvasRef} className="w-full h-auto" />
        </div>
      ) : (
        <canvas ref={canvasRef} className="hidden" />
      )}
    </div>
  )
}
