import { useRef, useState } from 'react'

interface ColorSwatch { hex: string; rgb: string; count: number; percent: number }

function rgbToHex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}

function quantize(r: number, g: number, b: number, bits = 5) {
  const shift = 8 - bits
  return `${r >> shift},${g >> shift},${b >> shift}`
}

function extractColors(canvas: HTMLCanvasElement, count = 8): ColorSwatch[] {
  const ctx = canvas.getContext('2d')!
  const { width, height } = canvas
  const data = ctx.getImageData(0, 0, width, height).data
  const map = new Map<string, { r: number; g: number; b: number; count: number }>()

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3]
    if (a < 128) continue
    const key = quantize(r, g, b)
    const existing = map.get(key)
    if (existing) existing.count++
    else map.set(key, { r, g, b, count: 1 })
  }

  const total = [...map.values()].reduce((s, v) => s + v.count, 0)
  return [...map.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, count)
    .map(({ r, g, b, count }) => {
      const sr = r << 3, sg = g << 3, sb = b << 3
      return {
        hex: rgbToHex(sr, sg, sb),
        rgb: `rgb(${sr}, ${sg}, ${sb})`,
        count,
        percent: Math.round((count / total) * 100),
      }
    })
}

export default function ImageColorExtractor() {
  const [colors, setColors] = useState<ColorSwatch[]>([])
  const [preview, setPreview] = useState('')
  const [copied, setCopied] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)

  function handleFile(file: File) {
    const url = URL.createObjectURL(file)
    setPreview(url)
    const img = new Image()
    img.onload = () => {
      const canvas = canvasRef.current!
      const MAX = 200
      const scale = Math.min(1, MAX / Math.max(img.width, img.height))
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      setColors(extractColors(canvas))
    }
    img.src = url
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text)
    setCopied(text)
    setTimeout(() => setCopied(''), 1500)
  }

  return (
    <div className="p-6 max-w-3xl mx-auto pb-20 md:pb-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Image Color Extractor</h1>
        <p className="text-muted-foreground text-sm mt-1">Extract the dominant colors from any image.</p>
      </div>

      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-10 cursor-pointer hover:border-primary transition-colors">
        <span className="text-muted-foreground text-sm">Click or drag an image here</span>
        <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
      </label>

      <canvas ref={canvasRef} className="hidden" />

      {preview && (
        <div className="rounded-xl overflow-hidden border border-border max-h-64 flex items-center justify-center bg-muted">
          <img src={preview} alt="preview" className="max-h-64 object-contain" />
        </div>
      )}

      {colors.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-semibold text-sm">Dominant Colors</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {colors.map(c => (
              <div key={c.hex} className="rounded-xl overflow-hidden border border-border">
                <div className="h-16 w-full" style={{ backgroundColor: c.hex }} />
                <div className="p-2 space-y-1">
                  <button onClick={() => copy(c.hex)} className="w-full text-left text-xs font-mono font-semibold hover:text-primary transition-colors">
                    {copied === c.hex ? '✓ Copied!' : c.hex.toUpperCase()}
                  </button>
                  <button onClick={() => copy(c.rgb)} className="w-full text-left text-xs text-muted-foreground hover:text-primary transition-colors">
                    {copied === c.rgb ? '✓ Copied!' : c.rgb}
                  </button>
                  <div className="text-xs text-muted-foreground">{c.percent}%</div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2 mt-2">
            <button
              onClick={() => copy(colors.map(c => c.hex).join(', '))}
              className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors"
            >
              Copy All HEX
            </button>
            <button
              onClick={() => copy(JSON.stringify(colors.map(c => ({ hex: c.hex, rgb: c.rgb })), null, 2))}
              className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors"
            >
              Copy as JSON
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
