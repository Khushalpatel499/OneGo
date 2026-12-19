import { useState, useEffect } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useProcessing } from '@/hooks/useProcessing'
import { downloadBlob } from '@/core/download-manager'
import { validateFile } from '@/core/file-engine'
import { formatBytes } from '@/lib/utils'

export default function ImageResizer() {
  const [file, setFile] = useState<File | null>(null)
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  const [lockAspect, setLockAspect] = useState(true)
  const [origSize, setOrigSize] = useState({ w: 0, h: 0 })
  const [result, setResult] = useState<Blob | null>(null)
  const { state, start, done, error, reset } = useProcessing()

  useEffect(() => {
    if (!file) return
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      setOrigSize({ w: img.naturalWidth, h: img.naturalHeight })
      setWidth(String(img.naturalWidth))
      setHeight(String(img.naturalHeight))
      URL.revokeObjectURL(url)
    }
    img.src = url
  }, [file])

  function handleWidthChange(val: string) {
    setWidth(val)
    if (lockAspect && origSize.w && origSize.h) {
      setHeight(String(Math.round((Number(val) / origSize.w) * origSize.h)))
    }
  }

  function handleHeightChange(val: string) {
    setHeight(val)
    if (lockAspect && origSize.w && origSize.h) {
      setWidth(String(Math.round((Number(val) / origSize.h) * origSize.w)))
    }
  }

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 50, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'] })
    if (err) { error(err); return }
    setFile(files[0]); setResult(null); reset()
  }

  async function handleResize() {
    if (!file || !width || !height) return
    start()
    try {
      const img = new Image()
      const url = URL.createObjectURL(file)
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url })
      URL.revokeObjectURL(url)
      const canvas = document.createElement('canvas')
      canvas.width = Number(width); canvas.height = Number(height)
      canvas.getContext('2d')!.drawImage(img, 0, 0, Number(width), Number(height))
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob(b => b ? res(b) : rej(new Error('Failed')), file.type, 0.92))
      setResult(blob); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Resize failed') }
  }

  function handleReset() { setFile(null); setResult(null); reset() }

  return (
    <ToolLayout toolId="image-resizer" name="Image Resizer" description="Resize images to exact dimensions while preserving quality." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/jpeg,image/png,image/webp" files={file ? [file] : []} onRemove={handleReset} hint="JPEG, PNG, WebP — up to 50 MB" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Width (px)</label>
                <Input type="number" value={width} onChange={e => handleWidthChange(e.target.value)} min={1} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Height (px)</label>
                <Input type="number" value={height} onChange={e => handleHeightChange(e.target.value)} min={1} />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={lockAspect} onChange={e => setLockAspect(e.target.checked)} className="accent-primary" />
              Lock aspect ratio
            </label>

            {origSize.w > 0 && (
              <p className="text-xs text-muted-foreground">Original: {origSize.w} × {origSize.h} px</p>
            )}

            <div className="flex gap-2">
              <Button onClick={handleResize} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Resizing…' : 'Resize Image'}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <div className="text-sm">
                  <p className="font-medium text-green-600 dark:text-green-400">Resized successfully</p>
                  <p className="text-muted-foreground text-xs mt-0.5">{width} × {height} px · {formatBytes(result.size)}</p>
                </div>
                <Button size="sm" onClick={() => downloadBlob(result, `resized_${file.name}`)}>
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
