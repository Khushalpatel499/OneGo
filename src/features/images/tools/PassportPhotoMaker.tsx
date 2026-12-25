import { useState, useRef, useCallback } from 'react'

const SIZES = [
  { label: 'India (35×45mm)', w: 413, h: 531 },
  { label: 'US (2×2 inch)', w: 600, h: 600 },
  { label: 'UK (35×45mm)', w: 413, h: 531 },
  { label: 'Schengen (35×45mm)', w: 413, h: 531 },
  { label: 'China (33×48mm)', w: 390, h: 567 },
]

const SHEET_COLS = 4, SHEET_ROWS = 2

export default function PassportPhotoMaker() {
  const [src, setSrc] = useState<string | null>(null)
  const [sizeIdx, setSizeIdx] = useState(0)
  const [bgColor, setBgColor] = useState('#ffffff')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)

  const render = useCallback((img: HTMLImageElement, size: typeof SIZES[0], bg: string) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const { w, h } = size
    // Sheet: 4×2 grid with 10px gap
    const gap = 10
    canvas.width = w * SHEET_COLS + gap * (SHEET_COLS + 1)
    canvas.height = h * SHEET_ROWS + gap * (SHEET_ROWS + 1)
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#e5e7eb'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    for (let r = 0; r < SHEET_ROWS; r++) {
      for (let c = 0; c < SHEET_COLS; c++) {
        const x = gap + c * (w + gap)
        const y = gap + r * (h + gap)
        ctx.fillStyle = bg
        ctx.fillRect(x, y, w, h)
        // Cover-fit image
        const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight)
        const sw = img.naturalWidth * scale, sh = img.naturalHeight * scale
        ctx.drawImage(img, x + (w - sw) / 2, y + (h - sh) / 2, sw, sh)
      }
    }
  }, [])

  function loadFile(file: File) {
    const reader = new FileReader()
    reader.onload = e => {
      const img = new Image()
      img.onload = () => {
        imgRef.current = img
        setSrc(e.target?.result as string)
        render(img, SIZES[sizeIdx], bgColor)
      }
      img.src = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  function update(idx: number, bg: string) {
    setSizeIdx(idx); setBgColor(bg)
    if (imgRef.current) render(imgRef.current, SIZES[idx], bg)
  }

  function download() {
    const a = document.createElement('a')
    a.href = canvasRef.current!.toDataURL('image/jpeg', 0.95)
    a.download = 'passport-photos.jpg'
    a.click()
  }

  return (
    <div className="max-w-lg mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      {!src ? (
        <label className="block border-2 border-dashed rounded-xl p-12 text-center cursor-pointer hover:border-primary transition-colors">
          <p className="text-4xl mb-2">🪪</p>
          <p className="text-sm text-muted-foreground">Upload your photo to create a passport photo sheet</p>
          <p className="text-xs text-muted-foreground mt-1">Use a front-facing photo with plain background</p>
          <input type="file" accept="image/*" className="hidden"
            onChange={e => e.target.files?.[0] && loadFile(e.target.files[0])} />
        </label>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Photo Size</label>
              <select value={sizeIdx} onChange={e => update(Number(e.target.value), bgColor)}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm">
                {SIZES.map((s, i) => <option key={i} value={i}>{s.label}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Background Color</label>
              <div className="flex gap-2">
                {['#ffffff', '#e8f4fd', '#f0f8e8'].map(c => (
                  <button key={c} onClick={() => update(sizeIdx, c)}
                    className={`w-10 h-10 rounded-lg border-2 transition-all ${bgColor === c ? 'border-primary scale-110' : 'border-transparent'}`}
                    style={{ background: c }} />
                ))}
                <input type="color" value={bgColor} onChange={e => update(sizeIdx, e.target.value)}
                  className="w-10 h-10 rounded-lg border cursor-pointer" />
              </div>
            </div>
          </div>

          <canvas ref={canvasRef} className="w-full rounded-xl border" />

          <div className="flex gap-2">
            <button onClick={download}
              className="flex-1 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-sm">
              ⬇ Download Sheet (4×2)
            </button>
            <button onClick={() => { setSrc(null); imgRef.current = null }}
              className="px-4 py-2 rounded-xl bg-muted text-sm font-medium">
              New Photo
            </button>
          </div>
          <p className="text-xs text-muted-foreground text-center">Print at 300 DPI for correct physical size. Crop face to fill frame before uploading.</p>
        </>
      )}
    </div>
  )
}
