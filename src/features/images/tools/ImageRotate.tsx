import { useState, useRef } from 'react'
import { Download, RotateCw, RotateCcw, FlipHorizontal, FlipVertical, RotateCcw as Reset } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { useProcessing } from '@/hooks/useProcessing'
import { downloadBlob } from '@/core/download-manager'
import { validateFile } from '@/core/file-engine'
import { formatBytes } from '@/lib/utils'

export default function ImageRotate() {
  const [file, setFile] = useState<File | null>(null)
  const [rotation, setRotation] = useState(0)
  const [flipH, setFlipH] = useState(false)
  const [flipV, setFlipV] = useState(false)
  const [preview, setPreview] = useState('')
  const [result, setResult] = useState<Blob | null>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const { state, start, done, error, reset } = useProcessing()

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 50, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'] })
    if (err) { error(err); return }
    setFile(files[0])
    setPreview(URL.createObjectURL(files[0]))
    setRotation(0); setFlipH(false); setFlipV(false); setResult(null); reset()
  }

  function handleReset() {
    setFile(null); setPreview(''); setRotation(0); setFlipH(false); setFlipV(false); setResult(null); reset()
  }

  async function handleApply() {
    if (!file || !imgRef.current) return
    start()
    try {
      const img = imgRef.current
      const rad = (rotation * Math.PI) / 180
      const sin = Math.abs(Math.sin(rad))
      const cos = Math.abs(Math.cos(rad))
      const w = Math.round(img.naturalWidth * cos + img.naturalHeight * sin)
      const h = Math.round(img.naturalWidth * sin + img.naturalHeight * cos)
      const canvas = document.createElement('canvas')
      canvas.width = w; canvas.height = h
      const ctx = canvas.getContext('2d')!
      ctx.translate(w / 2, h / 2)
      ctx.rotate(rad)
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1)
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob(b => b ? res(b) : rej(new Error('Failed')), file.type, 0.92))
      setResult(blob); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Failed') }
  }

  const transform = `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`

  return (
    <ToolLayout toolId="image-rotate" name="Image Rotate & Flip" description="Rotate images by any angle and flip horizontally or vertically." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/jpeg,image/png,image/webp" files={file ? [file] : []} onRemove={handleReset} hint="JPEG, PNG, WebP — up to 50 MB" />

        {file && preview && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            {/* Preview */}
            <div className="flex items-center justify-center bg-muted/30 rounded-lg min-h-[200px] overflow-hidden p-4">
              <img
                ref={imgRef}
                src={preview}
                alt="preview"
                style={{ transform, maxWidth: '100%', maxHeight: '300px', transition: 'transform 0.2s ease' }}
              />
            </div>

            {/* Rotation buttons */}
            <div className="space-y-3">
              <p className="text-sm font-medium">Rotate</p>
              <div className="flex flex-wrap gap-2">
                {[90, 180, 270].map(deg => (
                  <Button key={deg} variant="outline" size="sm" onClick={() => setRotation(r => (r + deg) % 360)}>
                    <RotateCw className="h-3.5 w-3.5 mr-1.5" />{deg}°
                  </Button>
                ))}
                <Button variant="outline" size="sm" onClick={() => setRotation(r => (r - 90 + 360) % 360)}>
                  <RotateCcw className="h-3.5 w-3.5 mr-1.5" />-90°
                </Button>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Custom angle</span><span>{rotation}°</span>
                </div>
                <input type="range" min={0} max={359} value={rotation} onChange={e => setRotation(Number(e.target.value))} className="w-full accent-primary" />
              </div>
            </div>

            {/* Flip buttons */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Flip</p>
              <div className="flex gap-2">
                <Button variant={flipH ? 'default' : 'outline'} size="sm" onClick={() => setFlipH(f => !f)}>
                  <FlipHorizontal className="h-3.5 w-3.5 mr-1.5" />Horizontal
                </Button>
                <Button variant={flipV ? 'default' : 'outline'} size="sm" onClick={() => setFlipV(f => !f)}>
                  <FlipVertical className="h-3.5 w-3.5 mr-1.5" />Vertical
                </Button>
                <Button variant="ghost" size="sm" onClick={() => { setRotation(0); setFlipH(false); setFlipV(false) }}>
                  <Reset className="h-3.5 w-3.5 mr-1.5" />Reset
                </Button>
              </div>
            </div>

            <Button onClick={handleApply} disabled={state.status === 'processing'} className="w-full">
              {state.status === 'processing' ? 'Applying…' : 'Apply & Download'}
            </Button>

            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <div className="text-sm">
                  <p className="font-medium text-green-600 dark:text-green-400">Done!</p>
                  <p className="text-muted-foreground text-xs mt-0.5">{formatBytes(result.size)}</p>
                </div>
                <Button size="sm" onClick={() => downloadBlob(result, `rotated_${file.name}`)}>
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
