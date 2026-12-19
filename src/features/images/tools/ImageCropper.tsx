import { useState, useRef, useEffect } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useProcessing } from '@/hooks/useProcessing'
import { downloadBlob } from '@/core/download-manager'
import { validateFile } from '@/core/file-engine'

export default function ImageCropper() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 })
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 0, h: 0 })
  const [result, setResult] = useState<Blob | null>(null)
  const { state, start, done, error, reset } = useProcessing()
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    const img = new Image()
    img.onload = () => {
      setImgSize({ w: img.naturalWidth, h: img.naturalHeight })
      setCrop({ x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight })
    }
    img.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 50, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'] })
    if (err) { error(err); return }
    setFile(files[0]); setResult(null); reset()
  }

  async function handleCrop() {
    if (!file) return
    start()
    try {
      const img = new Image()
      const url = URL.createObjectURL(file)
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url })
      URL.revokeObjectURL(url)
      const canvas = document.createElement('canvas')
      canvas.width = crop.w; canvas.height = crop.h
      canvas.getContext('2d')!.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h)
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob(b => b ? res(b) : rej(new Error('Crop failed')), file.type, 0.92))
      setResult(blob); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Crop failed') }
  }

  function handleReset() { setFile(null); setPreview(''); setResult(null); reset() }

  return (
    <ToolLayout toolId="image-cropper" name="Image Cropper" description="Crop images to custom dimensions or aspect ratios." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/jpeg,image/png,image/webp" files={file ? [file] : []} onRemove={handleReset} hint="JPEG, PNG, WebP — up to 50 MB" />

        {preview && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <img ref={imgRef} src={preview} alt="Preview" className="max-h-64 rounded-lg object-contain mx-auto" />

            <div className="grid grid-cols-2 gap-3">
              {(['x', 'y', 'w', 'h'] as const).map(key => (
                <div key={key}>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">
                    {key === 'x' ? 'Left (X)' : key === 'y' ? 'Top (Y)' : key === 'w' ? 'Width' : 'Height'} (px)
                  </label>
                  <Input
                    type="number" value={crop[key]} min={0}
                    max={key === 'x' || key === 'w' ? imgSize.w : imgSize.h}
                    onChange={e => setCrop(c => ({ ...c, [key]: Number(e.target.value) }))}
                  />
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground">Original: {imgSize.w} × {imgSize.h} px</p>

            <div className="flex gap-2">
              <Button onClick={handleCrop} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Cropping…' : 'Crop Image'}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <p className="text-sm font-medium text-green-600 dark:text-green-400">Cropped: {crop.w} × {crop.h} px</p>
                <Button size="sm" onClick={() => downloadBlob(result, `cropped_${file!.name}`)}>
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
