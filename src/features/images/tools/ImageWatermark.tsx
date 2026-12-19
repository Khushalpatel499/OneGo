import { useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { downloadBlob } from '@/core/download-manager'
import { validateFile } from '@/core/file-engine'
import { useProcessing } from '@/hooks/useProcessing'

type Position = 'top-left' | 'top-right' | 'center' | 'bottom-left' | 'bottom-right'

export default function ImageWatermark() {
  const [file, setFile] = useState<File | null>(null)
  const [text, setText] = useState('© My Brand')
  const [position, setPosition] = useState<Position>('bottom-right')
  const [opacity, setOpacity] = useState(70)
  const [fontSize, setFontSize] = useState(32)
  const [result, setResult] = useState<Blob | null>(null)
  const { state, start, done, error, reset } = useProcessing()

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 50, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'] })
    if (err) { error(err); return }
    setFile(files[0]); setResult(null); reset()
  }

  async function handleApply() {
    if (!file || !text.trim()) return
    start()
    try {
      const img = new Image()
      const url = URL.createObjectURL(file)
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url })
      URL.revokeObjectURL(url)
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)

      const pad = 20
      const fs = Math.max(12, Math.min(fontSize, Math.floor(canvas.width / 10)))
      ctx.font = `bold ${fs}px sans-serif`
      ctx.globalAlpha = opacity / 100
      ctx.fillStyle = '#ffffff'
      ctx.strokeStyle = '#000000'
      ctx.lineWidth = 2

      const tw = ctx.measureText(text).width
      const positions: Record<Position, [number, number]> = {
        'top-left': [pad, pad + fs],
        'top-right': [canvas.width - tw - pad, pad + fs],
        'center': [(canvas.width - tw) / 2, (canvas.height + fs) / 2],
        'bottom-left': [pad, canvas.height - pad],
        'bottom-right': [canvas.width - tw - pad, canvas.height - pad],
      }
      const [x, y] = positions[position]
      ctx.strokeText(text, x, y)
      ctx.fillText(text, x, y)

      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob(b => b ? res(b) : rej(new Error('Failed')), file.type, 0.92))
      setResult(blob); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Failed') }
  }

  function handleReset() { setFile(null); setResult(null); reset() }

  const positions: Position[] = ['top-left', 'top-right', 'center', 'bottom-left', 'bottom-right']

  return (
    <ToolLayout toolId="image-watermark" name="Image Watermark" description="Add a custom text watermark to any image." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/jpeg,image/png,image/webp" files={file ? [file] : []} onRemove={handleReset} hint="JPEG, PNG, WebP — up to 50 MB" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Watermark text</label>
                <Input value={text} onChange={e => setText(e.target.value)} placeholder="© Your Brand" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Font size: {fontSize}px</label>
                <input type="range" min={12} max={120} value={fontSize} onChange={e => setFontSize(Number(e.target.value))} className="w-full accent-primary mt-2" />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">Position</label>
              <div className="grid grid-cols-3 gap-1.5 max-w-xs">
                {positions.map(p => (
                  <button key={p} onClick={() => setPosition(p)}
                    className={`px-2 py-1.5 rounded border text-xs font-medium transition-colors ${position === p ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                    {p.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Opacity: {opacity}%</label>
              <input type="range" min={10} max={100} value={opacity} onChange={e => setOpacity(Number(e.target.value))} className="w-full accent-primary" />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleApply} disabled={state.status === 'processing' || !text.trim()} className="flex-1">
                {state.status === 'processing' ? 'Applying…' : 'Apply Watermark'}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <p className="text-sm font-medium text-green-600 dark:text-green-400">Watermark applied</p>
                <Button size="sm" onClick={() => downloadBlob(result, `watermarked_${file.name}`)}>
                  <Download className="h-3.5 w-3.5 mr-1.5" />Download
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
