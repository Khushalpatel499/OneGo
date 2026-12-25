import { useState, useRef, useCallback } from 'react'

export default function ImagePixelator() {
  const [src, setSrc] = useState<string | null>(null)
  const [pixelSize, setPixelSize] = useState(10)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const origRef = useRef<HTMLImageElement | null>(null)

  function loadFile(file: File) {
    const reader = new FileReader()
    reader.onload = e => {
      const img = new Image()
      img.onload = () => {
        origRef.current = img
        setSrc(e.target?.result as string)
        pixelate(img, pixelSize)
      }
      img.src = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  const pixelate = useCallback((img: HTMLImageElement, size: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const W = img.naturalWidth, H = img.naturalHeight
    canvas.width = W; canvas.height = H
    const ctx = canvas.getContext('2d')!
    // Draw small then scale up
    const offscreen = document.createElement('canvas')
    offscreen.width = Math.max(1, Math.floor(W / size))
    offscreen.height = Math.max(1, Math.floor(H / size))
    const octx = offscreen.getContext('2d')!
    octx.drawImage(img, 0, 0, offscreen.width, offscreen.height)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(offscreen, 0, 0, W, H)
  }, [])

  function handlePixelChange(v: number) {
    setPixelSize(v)
    if (origRef.current) pixelate(origRef.current, v)
  }

  function download() {
    const canvas = canvasRef.current
    if (!canvas) return
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = 'pixelated.png'
    a.click()
  }

  return (
    <div className="max-w-lg mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      {!src ? (
        <label className="block border-2 border-dashed rounded-xl p-12 text-center cursor-pointer hover:border-primary transition-colors">
          <p className="text-4xl mb-2">🎨</p>
          <p className="text-sm text-muted-foreground">Drop an image or <span className="text-primary font-medium">browse</span></p>
          <input type="file" accept="image/*" className="hidden"
            onChange={e => e.target.files?.[0] && loadFile(e.target.files[0])} />
        </label>
      ) : (
        <>
          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-sm font-medium">Pixel Size</label>
              <span className="text-sm font-bold text-primary">{pixelSize}px</span>
            </div>
            <input type="range" min={2} max={64} step={1} value={pixelSize}
              onChange={e => handlePixelChange(Number(e.target.value))}
              className="w-full accent-primary" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>2px (subtle)</span><span>64px (blocky)</span>
            </div>
          </div>

          <canvas ref={canvasRef} className="w-full rounded-xl border object-contain max-h-[400px]" />

          <div className="flex gap-2">
            <button onClick={download}
              className="flex-1 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-sm">
              ⬇ Download PNG
            </button>
            <button onClick={() => { setSrc(null); origRef.current = null }}
              className="px-4 py-2 rounded-xl bg-muted text-sm font-medium">
              New Image
            </button>
          </div>
        </>
      )}
    </div>
  )
}
