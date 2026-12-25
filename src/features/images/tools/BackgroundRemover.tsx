import { useRef, useState } from 'react'

function hexToRgb(hex: string) {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  }
}

export default function BackgroundRemover() {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [preview, setPreview] = useState('')
  const [bgColor, setBgColor] = useState('#ffffff')
  const [tolerance, setTolerance] = useState(30)
  const [done, setDone] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hiddenRef = useRef<HTMLCanvasElement>(null)

  function loadImage(file: File) {
    const url = URL.createObjectURL(file)
    setPreview(url)
    const image = new Image()
    image.onload = () => { setImg(image); setDone(false) }
    image.src = url
  }

  function removeBackground() {
    if (!img || !canvasRef.current || !hiddenRef.current) return
    const hidden = hiddenRef.current
    hidden.width = img.width
    hidden.height = img.height
    const hCtx = hidden.getContext('2d')!
    hCtx.drawImage(img, 0, 0)
    const imageData = hCtx.getImageData(0, 0, img.width, img.height)
    const d = imageData.data
    const { r: tr, g: tg, b: tb } = hexToRgb(bgColor)
    for (let i = 0; i < d.length; i += 4) {
      const diff = Math.sqrt((d[i] - tr) ** 2 + (d[i + 1] - tg) ** 2 + (d[i + 2] - tb) ** 2)
      if (diff <= tolerance) d[i + 3] = 0
    }
    const canvas = canvasRef.current
    canvas.width = img.width
    canvas.height = img.height
    canvas.getContext('2d')!.putImageData(imageData, 0, 0)
    setDone(true)
  }

  function download() {
    canvasRef.current?.toBlob(blob => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'no-background.png'
      a.click()
    })
  }

  const QUICK = ['#ffffff', '#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00']

  return (
    <div className="p-6 max-w-3xl mx-auto pb-20 md:pb-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Background Remover</h1>
        <p className="text-muted-foreground text-sm mt-1">Remove solid color backgrounds from images. Exports as transparent PNG.</p>
      </div>

      <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-sm">
        Best for logos and product photos with a clean solid background. Increase tolerance for fuzzy edges.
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Background Color to Remove</label>
          <div className="flex gap-2 mt-1">
            <input type="color" value={bgColor} onChange={e => { setBgColor(e.target.value); setDone(false) }} className="h-10 w-14 rounded-lg border border-border cursor-pointer" />
            <input type="text" value={bgColor} onChange={e => { setBgColor(e.target.value); setDone(false) }} className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-sm font-mono" />
          </div>
          <div className="flex gap-2 mt-2">
            {QUICK.map(c => (
              <button key={c} onClick={() => { setBgColor(c); setDone(false) }} title={c}
                className="w-7 h-7 rounded-full border-2 border-border hover:scale-110 transition-transform"
                style={{ backgroundColor: c }} />
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Tolerance: {tolerance}</label>
          <input type="range" min={0} max={150} value={tolerance} onChange={e => { setTolerance(+e.target.value); setDone(false) }} className="w-full mt-2" />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Exact</span><span>Fuzzy</span>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={removeBackground} disabled={!img}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
          Remove Background
        </button>
        <button onClick={download} disabled={!done}
          className="px-4 py-2 rounded-lg border border-border text-sm font-medium disabled:opacity-50">
          Download PNG
        </button>
      </div>

      <canvas ref={hiddenRef} className="hidden" />
      {done ? (
        <div className="rounded-xl overflow-hidden border border-border"
          style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\'%3E%3Crect width=\'8\' height=\'8\' fill=\'%23ccc\'/%3E%3Crect x=\'8\' y=\'8\' width=\'8\' height=\'8\' fill=\'%23ccc\'/%3E%3C/svg%3E")' }}>
          <canvas ref={canvasRef} className="w-full h-auto" />
        </div>
      ) : (
        <canvas ref={canvasRef} className="hidden" />
      )}
    </div>
  )
}
