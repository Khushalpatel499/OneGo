import { useState, useRef, useEffect } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/core/download-manager'
import { validateFile } from '@/core/file-engine'
import { useProcessing } from '@/hooks/useProcessing'

interface Filters { brightness: number; contrast: number; saturation: number; grayscale: number }
const DEFAULT: Filters = { brightness: 100, contrast: 100, saturation: 100, grayscale: 0 }

const SLIDERS: { key: keyof Filters; label: string; min: number; max: number; unit: string }[] = [
  { key: 'brightness', label: 'Brightness', min: 0, max: 200, unit: '%' },
  { key: 'contrast', label: 'Contrast', min: 0, max: 200, unit: '%' },
  { key: 'saturation', label: 'Saturation', min: 0, max: 200, unit: '%' },
  { key: 'grayscale', label: 'Grayscale', min: 0, max: 100, unit: '%' },
]

export default function ImageFilters() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [filters, setFilters] = useState<Filters>(DEFAULT)
  const [result, setResult] = useState<Blob | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const { state, start, done, error, reset } = useProcessing()

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 50, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'] })
    if (err) { error(err); return }
    setFile(files[0]); setFilters(DEFAULT); setResult(null); reset()
  }

  function filterString(f: Filters) {
    return `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturation}%) grayscale(${f.grayscale}%)`
  }

  async function handleApply() {
    if (!file) return
    start()
    try {
      const img = new Image()
      const url = URL.createObjectURL(file)
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url })
      URL.revokeObjectURL(url)
      imgRef.current = img
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')!
      ctx.filter = filterString(filters)
      ctx.drawImage(img, 0, 0)
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob(b => b ? res(b) : rej(new Error('Failed')), file.type, 0.92))
      setResult(blob); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Failed') }
  }

  function handleReset() { setFile(null); setPreview(''); setFilters(DEFAULT); setResult(null); reset() }

  return (
    <ToolLayout toolId="image-filters" name="Image Filters" description="Apply brightness, contrast, saturation and grayscale filters." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/jpeg,image/png,image/webp" files={file ? [file] : []} onRemove={handleReset} hint="JPEG, PNG, WebP — up to 50 MB" />

        {preview && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <img
              src={preview} alt="Preview"
              className="max-h-56 rounded-lg object-contain mx-auto"
              style={{ filter: filterString(filters) }}
            />

            <div className="space-y-3">
              {SLIDERS.map(s => (
                <div key={s.key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium">{s.label}</span>
                    <span className="text-muted-foreground">{filters[s.key]}{s.unit}</span>
                  </div>
                  <input
                    type="range" min={s.min} max={s.max} value={filters[s.key]}
                    onChange={e => setFilters(f => ({ ...f, [s.key]: Number(e.target.value) }))}
                    className="w-full accent-primary"
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Button onClick={handleApply} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Applying…' : 'Apply Filters'}
              </Button>
              <Button variant="outline" onClick={() => setFilters(DEFAULT)}>Reset filters</Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <p className="text-sm font-medium text-green-600 dark:text-green-400">Filters applied</p>
                <Button size="sm" onClick={() => downloadBlob(result, `filtered_${file!.name}`)}>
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
