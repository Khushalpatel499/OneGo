import { useRef, useState } from 'react'

export default function ImageSplitter() {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [preview, setPreview] = useState('')
  const [cols, setCols] = useState(3)
  const [rows, setRows] = useState(3)
  const [tiles, setTiles] = useState<string[]>([])
  const hiddenRef = useRef<HTMLCanvasElement>(null)

  function loadImage(file: File) {
    const url = URL.createObjectURL(file)
    setPreview(url)
    const image = new Image()
    image.onload = () => { setImg(image); setTiles([]) }
    image.src = url
  }

  function split() {
    if (!img || !hiddenRef.current) return
    const tileW = Math.floor(img.width / cols)
    const tileH = Math.floor(img.height / rows)
    const canvas = hiddenRef.current
    const ctx = canvas.getContext('2d')!
    const result: string[] = []

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        canvas.width = tileW
        canvas.height = tileH
        ctx.clearRect(0, 0, tileW, tileH)
        ctx.drawImage(img, c * tileW, r * tileH, tileW, tileH, 0, 0, tileW, tileH)
        result.push(canvas.toDataURL('image/png'))
      }
    }
    setTiles(result)
  }

  function downloadTile(url: string, index: number) {
    const a = document.createElement('a')
    a.href = url
    a.download = `tile-${index + 1}.png`
    a.click()
  }

  function downloadAll() {
    tiles.forEach((url, i) => {
      setTimeout(() => downloadTile(url, i), i * 150)
    })
  }

  return (
    <div className="p-6 max-w-3xl mx-auto pb-20 md:pb-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Image Splitter</h1>
        <p className="text-muted-foreground text-sm mt-1">Split any image into a grid of tiles. Perfect for Instagram grid posts.</p>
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

      <div className="flex flex-wrap gap-6 items-center">
        <div>
          <label className="text-sm font-medium">Columns: {cols}</label>
          <input type="range" min={1} max={6} value={cols} onChange={e => { setCols(+e.target.value); setTiles([]) }} className="w-32 mt-1 block" />
        </div>
        <div>
          <label className="text-sm font-medium">Rows: {rows}</label>
          <input type="range" min={1} max={6} value={rows} onChange={e => { setRows(+e.target.value); setTiles([]) }} className="w-32 mt-1 block" />
        </div>
        <div className="text-sm text-muted-foreground">
          → {cols * rows} tiles
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={split} disabled={!img}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
          Split Image
        </button>
        <button onClick={downloadAll} disabled={tiles.length === 0}
          className="px-4 py-2 rounded-lg border border-border text-sm font-medium disabled:opacity-50">
          Download All ({tiles.length})
        </button>
      </div>

      <canvas ref={hiddenRef} className="hidden" />

      {tiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Tiles — click any to download</p>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
            {tiles.map((url, i) => (
              <button key={i} onClick={() => downloadTile(url, i)}
                className="rounded-lg overflow-hidden border border-border hover:border-primary transition-colors group relative">
                <img src={url} alt={`tile ${i + 1}`} className="w-full h-auto" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium">
                  Download
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
