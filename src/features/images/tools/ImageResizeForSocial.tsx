import { useRef, useState } from 'react'

const PRESETS = [
  { label: 'Instagram Post', w: 1080, h: 1080 },
  { label: 'Instagram Story', w: 1080, h: 1920 },
  { label: 'Instagram Landscape', w: 1080, h: 566 },
  { label: 'Twitter Post', w: 1200, h: 675 },
  { label: 'Twitter Header', w: 1500, h: 500 },
  { label: 'Facebook Post', w: 1200, h: 630 },
  { label: 'Facebook Cover', w: 820, h: 312 },
  { label: 'LinkedIn Post', w: 1200, h: 627 },
  { label: 'LinkedIn Banner', w: 1584, h: 396 },
  { label: 'YouTube Thumbnail', w: 1280, h: 720 },
  { label: 'YouTube Banner', w: 2560, h: 1440 },
  { label: 'Pinterest Pin', w: 1000, h: 1500 },
  { label: 'WhatsApp DP', w: 500, h: 500 },
  { label: 'Custom', w: 0, h: 0 },
]

type Fit = 'cover' | 'contain' | 'stretch'

export default function ImageResizeForSocial() {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [preview, setPreview] = useState('')
  const [preset, setPreset] = useState(PRESETS[0])
  const [customW, setCustomW] = useState(800)
  const [customH, setCustomH] = useState(600)
  const [fit, setFit] = useState<Fit>('cover')
  const [bg, setBg] = useState('#ffffff')
  const [done, setDone] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  function loadImage(file: File) {
    const url = URL.createObjectURL(file)
    setPreview(url)
    const image = new Image()
    image.onload = () => { setImg(image); setDone(false) }
    image.src = url
  }

  const targetW = preset.label === 'Custom' ? customW : preset.w
  const targetH = preset.label === 'Custom' ? customH : preset.h

  function resize() {
    if (!img || !canvasRef.current) return
    const canvas = canvasRef.current
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, targetW, targetH)
    if (fit === 'stretch') {
      ctx.drawImage(img, 0, 0, targetW, targetH)
    } else {
      const scale = fit === 'cover'
        ? Math.max(targetW / img.width, targetH / img.height)
        : Math.min(targetW / img.width, targetH / img.height)
      const sw = img.width * scale
      const sh = img.height * scale
      ctx.drawImage(img, (targetW - sw) / 2, (targetH - sh) / 2, sw, sh)
    }
    setDone(true)
  }

  function download() {
    canvasRef.current?.toBlob(blob => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `${preset.label.replace(/\s+/g, '-').toLowerCase()}.png`
      a.click()
    })
  }

  return (
    <div className="p-6 max-w-3xl mx-auto pb-20 md:pb-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Social Media Image Resizer</h1>
        <p className="text-muted-foreground text-sm mt-1">Resize any image to exact social media dimensions instantly.</p>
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

      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {PRESETS.map(p => (
          <button key={p.label} onClick={() => { setPreset(p); setDone(false) }}
            className={`px-3 py-2 rounded-lg border text-left transition-colors ${preset.label === p.label ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted'}`}>
            <div className="text-xs font-medium">{p.label}</div>
            {p.w > 0 && <div className="text-xs text-muted-foreground">{p.w}×{p.h}</div>}
          </button>
        ))}
      </div>

      {preset.label === 'Custom' && (
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-xs font-medium">Width (px)</label>
            <input type="number" value={customW} onChange={e => setCustomW(+e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm" />
          </div>
          <div className="flex-1">
            <label className="text-xs font-medium">Height (px)</label>
            <input type="number" value={customH} onChange={e => setCustomH(+e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm" />
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex gap-2">
          {(['cover', 'contain', 'stretch'] as Fit[]).map(f => (
            <button key={f} onClick={() => setFit(f)}
              className={`px-3 py-1.5 rounded-lg border text-sm capitalize transition-colors ${fit === f ? 'border-primary bg-primary/10 font-medium' : 'border-border hover:bg-muted'}`}>
              {f}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <label className="text-sm">BG</label>
          <input type="color" value={bg} onChange={e => setBg(e.target.value)} className="h-8 w-12 rounded border border-border cursor-pointer" />
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={resize} disabled={!img}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
          Resize to {targetW}×{targetH}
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
