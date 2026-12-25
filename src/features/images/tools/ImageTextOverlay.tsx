import { useRef, useState } from 'react'

const FONTS = ['Impact', 'Arial', 'Georgia', 'Courier New', 'Verdana', 'Times New Roman']
const POSITIONS = ['top-left', 'top-center', 'top-right', 'center', 'bottom-left', 'bottom-center', 'bottom-right']

export default function ImageTextOverlay() {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [text, setText] = useState('Your Text Here')
  const [font, setFont] = useState('Impact')
  const [size, setSize] = useState(48)
  const [color, setColor] = useState('#ffffff')
  const [stroke, setStroke] = useState('#000000')
  const [strokeW, setStrokeW] = useState(2)
  const [position, setPosition] = useState('bottom-center')
  const [opacity, setOpacity] = useState(100)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  function loadImage(file: File) {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => { setImg(image); drawCanvas(image) }
    image.src = url
  }

  function drawCanvas(image = img) {
    if (!image || !canvasRef.current) return
    const canvas = canvasRef.current
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(image, 0, 0)

    ctx.globalAlpha = opacity / 100
    ctx.font = `${size}px ${font}`
    ctx.fillStyle = color
    ctx.strokeStyle = stroke
    ctx.lineWidth = strokeW
    ctx.textAlign = position.includes('left') ? 'left' : position.includes('right') ? 'right' : 'center'
    ctx.textBaseline = position.startsWith('top') ? 'top' : position.startsWith('bottom') ? 'bottom' : 'middle'

    const pad = 20
    const x = position.includes('left') ? pad : position.includes('right') ? image.width - pad : image.width / 2
    const y = position.startsWith('top') ? pad : position.startsWith('bottom') ? image.height - pad : image.height / 2

    if (strokeW > 0) ctx.strokeText(text, x, y)
    ctx.fillText(text, x, y)
    ctx.globalAlpha = 1
  }

  function download() {
    canvasRef.current?.toBlob(blob => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'text-overlay.png'
      a.click()
    })
  }

  return (
    <div className="p-6 max-w-4xl mx-auto pb-20 md:pb-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Image Text Overlay</h1>
        <p className="text-muted-foreground text-sm mt-1">Add custom text to any image with full style control.</p>
      </div>

      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-10 cursor-pointer hover:border-primary transition-colors">
        <span className="text-muted-foreground text-sm">Click or drag an image here</span>
        <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && loadImage(e.target.files[0])} />
      </label>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="col-span-2 md:col-span-3">
          <label className="text-sm font-medium">Text</label>
          <input className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm" value={text} onChange={e => setText(e.target.value)} />
        </div>

        <div>
          <label className="text-sm font-medium">Font</label>
          <select className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm" value={font} onChange={e => setFont(e.target.value)}>
            {FONTS.map(f => <option key={f}>{f}</option>)}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium">Position</label>
          <select className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm" value={position} onChange={e => setPosition(e.target.value)}>
            {POSITIONS.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium">Size: {size}px</label>
          <input type="range" min={12} max={200} value={size} onChange={e => setSize(+e.target.value)} className="w-full mt-1" />
        </div>

        <div>
          <label className="text-sm font-medium">Text Color</label>
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-full mt-1 h-10 rounded-lg border border-border cursor-pointer" />
        </div>

        <div>
          <label className="text-sm font-medium">Stroke Color</label>
          <input type="color" value={stroke} onChange={e => setStroke(e.target.value)} className="w-full mt-1 h-10 rounded-lg border border-border cursor-pointer" />
        </div>

        <div>
          <label className="text-sm font-medium">Stroke Width: {strokeW}px</label>
          <input type="range" min={0} max={10} value={strokeW} onChange={e => setStrokeW(+e.target.value)} className="w-full mt-1" />
        </div>

        <div>
          <label className="text-sm font-medium">Opacity: {opacity}%</label>
          <input type="range" min={10} max={100} value={opacity} onChange={e => setOpacity(+e.target.value)} className="w-full mt-1" />
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={() => drawCanvas()} disabled={!img} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
          Apply Text
        </button>
        <button onClick={download} disabled={!img} className="px-4 py-2 rounded-lg border border-border text-sm font-medium disabled:opacity-50">
          Download PNG
        </button>
      </div>

      {img && (
        <div className="rounded-xl overflow-hidden border border-border">
          <canvas ref={canvasRef} className="w-full h-auto" />
        </div>
      )}
    </div>
  )
}
